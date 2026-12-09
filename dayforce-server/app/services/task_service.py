from database import task_collection ,Admin_collection, user_collection
import re
from models.task_models import TaskModel, SubmittedDetails,CommentsObj, UpdateSpentTimeModel, UpdateTaskModel, SubTaskModel
from models.notification_models import NotificationModel
from services.notification_service import NotificationService
from datetime import datetime, timezone 
import io
import time
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.encoders import jsonable_encoder


class taskService:
    _overdue_last_checked_at = None
    _overdue_check_interval_seconds = 300
    _task_summary_cache = {}
    _task_summary_cache_ttl_seconds = 30
    _task_list_projection = {"assignedTo.submittedDetails": 0}

    @staticmethod
    def _notify_admins(sender_name, task_id, task_title, type, message):
        try:
            admins = list(Admin_collection.find({}))
            for admin in admins:
                notification = NotificationModel(
                    recipientEmail=admin.get("email"),
                    senderName=sender_name,
                    taskId=str(task_id),
                    taskTitle=task_title,
                    type=type,
                    message=message
                )
                success = NotificationService.create_notification(notification)
                print(f"[ADMIN NOTIF] Sent {type} to {admin.get('email')}, Status: {success}")
        except Exception as e:
            print(f"Error notifying admins: {e}")

    @staticmethod
    def _handle_mentions(text, sender_name, task_id, task_title, context="description", notified_emails=None):
        if not text:
            return notified_emails or set()
        
        if notified_emails is None:
            notified_emails = set()

        try:
            print(f"[MENTIONS DEBUG] Processing {context} for {task_title}")
            
            # 1. Clean HTML tags for searching (replaces tags with spaces to avoid joining text accidentally)
            clean_text = re.sub(r'<[^>]+>', ' ', text)
            print(f"[MENTIONS DEBUG] Clean text: {clean_text}")

            # 2. Fetch all mention targets (optimized for current small user base)
            users = list(user_collection.find({}, {"userName": 1, "email": 1}))
            admins = list(Admin_collection.find({}, {"userName": 1, "email": 1}))
            
            registry = []
            for u in users + admins:
                if u.get("userName"): registry.append(u["userName"])
                if u.get("email"): registry.append(u["email"])
            
            # Sort by length descending to catch "@Prashant Gatkawar" before "@Prashant"
            registry = sorted(list(set(registry)), key=len, reverse=True)

            msg_map = {
                "comment": "mentioned you in a comment",
                "task description": "mentioned you in the task description",
                "work submission": "mentioned you in a work submission"
            }
            mention_msg = msg_map.get(context, f"mentioned you in {context}")

            temp_text = clean_text.lower()
            for target in registry:
                pattern = f"@{target.lower()}"
                if pattern in temp_text:
                    print(f"[MENTIONS DEBUG] Match found for: {pattern}")
                    
                    # Lookup actual user doc to get their current email
                    filter_q = {"$or": [
                        {"userName": {"$regex": f"^{re.escape(target)}$", "$options": "i"}},
                        {"email": {"$regex": f"^{re.escape(target)}$", "$options": "i"}}
                    ]}
                    user_doc = user_collection.find_one(filter_q) or Admin_collection.find_one(filter_q)

                    if user_doc:
                        recipient_email = user_doc.get("email")
                        if recipient_email and recipient_email != sender_name and recipient_email not in notified_emails:
                            notification = NotificationModel(
                                recipientEmail=recipient_email,
                                senderName=sender_name,
                                taskId=str(task_id),
                                taskTitle=task_title,
                                type="mention",
                                message=mention_msg
                            )
                            success = NotificationService.create_notification(notification)
                            print(f"[MENTIONS DEBUG] Notification sent to {recipient_email}: {success}")
                            notified_emails.add(recipient_email)
                    
                    # Consume the match in temp_text to prevent shorter registry items from re-matching the same spot
                    temp_text = temp_text.replace(pattern, " [MATCHED] ")
            
            return notified_emails
        except Exception as e:
            print(f"[MENTIONS DEBUG] Error in _handle_mentions: {e}")
            return notified_emails


    @staticmethod
    def _make_utc_aware(data):
        """Recursively ensure all datetime objects in dictionaries or lists are UTC-aware."""
        if isinstance(data, dict):
            for k, v in data.items():
                if isinstance(v, datetime):
                    if v.tzinfo is None:
                        data[k] = v.replace(tzinfo=timezone.utc)
                elif isinstance(v, (dict, list)):
                    taskService._make_utc_aware(v)
        elif isinstance(data, list):
            for i in range(len(data)):
                v = data[i]
                if isinstance(v, datetime):
                    if v.tzinfo is None:
                        data[i] = v.replace(tzinfo=timezone.utc)
                elif isinstance(v, (dict, list)):
                    taskService._make_utc_aware(v)
        return data

    @staticmethod
    def _normalize_task(task):
        if "assignedTo" in task:
            if isinstance(task["assignedTo"], list):
                if len(task["assignedTo"]) > 0:
                    task["assignedTo"] = task["assignedTo"][0]
                else:
                    task["assignedTo"] = {}
        return task

    @staticmethod
    def _get_assigned_to_update_prefix(task):
        assigned_to = task.get("assignedTo")
        if isinstance(assigned_to, list):
            return "assignedTo.0"
        return "assignedTo"

    @staticmethod
    def _get_assigned_to_data(task):
        assigned_to = task.get("assignedTo")
        if isinstance(assigned_to, list):
            return assigned_to[0] if assigned_to else {}
        return assigned_to or {}

    @staticmethod
    def _empty_task_summary():
        return {
            "Total_task": 0,
            "In_Progress": 0,
            "Completed": 0,
            "Over_Due": 0,
            "Todo": 0,
            "Todo_task": 0,
            "Closed": 0,
        }

    @staticmethod
    def _clear_task_summary_cache():
        taskService._task_summary_cache.clear()

    @staticmethod
    def _task_summary_cache_key(scope, payload, query):
        email = payload.get("email", "unknown")
        return f"{scope}:{email}:{repr(query)}"

    @staticmethod
    def _get_task_status_summary(query, cache_key=None):
        now = time.monotonic()
        if cache_key:
            cached = taskService._task_summary_cache.get(cache_key)
            if cached and cached["expires_at"] > now:
                return cached["summary"].copy()

        pipeline = [
            {"$match": query},
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ]
        status_counts = list(task_collection.aggregate(pipeline, maxTimeMS=8000))
        summary = taskService._empty_task_summary()

        for status_doc in status_counts:
            status = status_doc.get("_id")
            if not status:
                continue
            count = status_doc.get("count", 0)
            summary["Total_task"] += count

            normalized_status = status.strip().lower()
            if normalized_status == "in progress":
                summary["In_Progress"] += count
            elif normalized_status == "completed":
                summary["Completed"] += count
            elif normalized_status == "over due":
                summary["Over_Due"] += count
            elif normalized_status in ["todo", "to do", "to-do"]:
                summary["Todo"] += count
            elif normalized_status == "closed":
                summary["Closed"] += count

        summary["Todo_task"] = summary["Todo"]
        if cache_key:
            taskService._task_summary_cache[cache_key] = {
                "expires_at": now + taskService._task_summary_cache_ttl_seconds,
                "summary": summary.copy(),
            }
        return summary

    @staticmethod
    def _get_visibility_query(payload):
        if Admin_collection.find_one({"email": payload["email"]}, {"_id": 1}):
            return {}

        return {
            "$or": [
                {"CreatedBy": payload["email"]},
                {"assignedTo.useremail": payload["email"]},
            ]
        }

    @staticmethod
    def _combine_queries(*queries):
        active_queries = [query for query in queries if query]
        if not active_queries:
            return {}
        if len(active_queries) == 1:
            return active_queries[0]
        return {"$and": active_queries}

    @staticmethod
    def _bulk_update_overdue_tasks(base_query=None, force=False):
        try:
            now = datetime.now(timezone.utc)
            if (
                not force
                and taskService._overdue_last_checked_at
                and (now - taskService._overdue_last_checked_at).total_seconds()
                < taskService._overdue_check_interval_seconds
            ):
                return 0

            taskService._overdue_last_checked_at = now
            current_date_str = now.strftime("%Y-%m-%d")
            overdue_filter = {
                "dueDate": {"$lt": current_date_str, "$nin": ["", None], "$type": "string"},
                "status": {"$nin": ["Over Due", "Completed", "Closed", "On Hold", "Rejected"]}
            }

            query = taskService._combine_queries(base_query or {}, overdue_filter)
            result = task_collection.update_many(
                query,
                {"$set": {
                    "status": "Over Due",
                    "updatedAt": now
                }}
            )
            if result.modified_count:
                taskService._clear_task_summary_cache()
            return result.modified_count
        except Exception as e:
            taskService._overdue_last_checked_at = None
            print(f"Error bulk updating overdue tasks: {e}")
            return 0

    @staticmethod
    def create_task(task: TaskModel):
        try:
            new_task = task.model_dump()
            for user in new_task["assignedTo"]:
                taskData = new_task.copy()
                taskData["assignedTo"] = user
                result = task_collection.insert_one(taskData)
                task_id_str = str(result.inserted_id)

                # Notify assignee
                notification = NotificationModel(
                    recipientEmail=user.get("useremail"),
                    senderName=new_task.get("CreatedBy", "Admin"),
                    taskId=task_id_str,
                    taskTitle=new_task.get("title", "New Task"),
                    type="assign",
                    message=f"assigned a new task to you: {new_task.get('title')}"
                )
                NotificationService.create_notification(notification)

            # Support @Mentions in description
            taskService._handle_mentions(
                text=new_task.get("description"),
                sender_name=new_task.get("CreatedBy", "Admin"),
                task_id=task_id_str,
                task_title=new_task.get("title", "New Task"),
                context="task description"
            )

            # Notify Admins
            taskService._notify_admins(
                sender_name=new_task.get("CreatedBy", "Admin"),
                task_id=task_id_str,
                task_title=new_task.get("title", "New Task"),
                type="assign",
                message=f"created a new task: {new_task.get('title')}"
            )

            taskService._clear_task_summary_cache()
            return JSONResponse(
                status_code=201,
                content={
                    "message": "Task Created Successfully",
                },
            )
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def update_task(task_id, task: UpdateTaskModel, payload=None):
        try:
            existing_task = task_collection.find_one({"_id": task_id})

            if not existing_task:
                return JSONResponse(status_code=404, content={"message": "Task not found"})

            # Preserve detailed fields from existing task if they are missing or empty in the update
            existing_assigned = existing_task.get("assignedTo", {})
            if isinstance(existing_assigned, list) and len(existing_assigned) > 0:
                existing_assigned = existing_assigned[0]
            elif not isinstance(existing_assigned, dict):
                existing_assigned = {}

            # Convert new task data to dictionary
            new_task = task.model_dump()
            new_task["updatedAt"] = datetime.now(timezone.utc)

            # Ensure assignedTo is a dictionary for processing
            if "assignedTo" in new_task and isinstance(new_task["assignedTo"], list) and len(new_task["assignedTo"]) > 0:
                assigned_user = new_task["assignedTo"][0]
                
                # MERGE LOGIC: Preserve submittedDetails and other nested fields if they are empty in the update
                existing_submitted = existing_assigned.get("submittedDetails", {})
                new_submitted = assigned_user.get("submittedDetails", {})
                
                # If the new payload has empty submittedDetails (defaults), use the existing one
                if existing_submitted and (not new_submitted or not any(new_submitted.values()) or (len(new_submitted.get("comments", [])) == 0 and not new_submitted.get("submittedWork"))):
                    assigned_user["submittedDetails"] = existing_submitted
                elif existing_submitted and new_submitted:
                    # Deep merge comments if needed, but usually we just want to preserve the whole existing block 
                    # if the update is coming from a general task edit form.
                    if not new_submitted.get("comments") and existing_submitted.get("comments"):
                        new_submitted["comments"] = existing_submitted["comments"]
                    if not new_submitted.get("files") and existing_submitted.get("files"):
                        new_submitted["files"] = existing_submitted["files"]
                
                new_task["assignedTo"] = assigned_user

            # Preserve other root level fields if necessary (e.g. spentTimeHistory if not provided)
            if not new_task.get("spentTimeHistory") and existing_task.get("spentTimeHistory"):
                new_task["spentTimeHistory"] = existing_task["spentTimeHistory"]

            work_estimate = new_task.get("workEstimate")
            spent_time = new_task.get("spentTime")
            try:
                work_estimate = float(work_estimate or 0)
            except (TypeError, ValueError):
                work_estimate = 0
            try:
                spent_time = float(spent_time or 0)
            except (TypeError, ValueError):
                spent_time = 0
            new_task["remainingWork"] = max(0, work_estimate - spent_time)

            # Perform the update
            result = task_collection.update_one(
                {"_id": task_id}, {"$set": new_task}
            )

            # Support @Mentions in description during updates
            sender_name = payload.get("userName") if payload and payload.get("userName") else new_task.get("CreatedBy", "Admin")
            sender_email = payload.get("email") if payload else None
            # Handle @Mentions in description
            taskService._handle_mentions(
                text=new_task.get("description"),
                sender_name=sender_name,
                task_id=task_id,
                task_title=new_task.get("title", "Task"),
                context="task description"
            )

            # Notify assigned user(s) of task edit
            assigned_raw = new_task.get("assignedTo") or existing_task.get("assignedTo")
            assigned_list = assigned_raw if isinstance(assigned_raw, list) else ([assigned_raw] if isinstance(assigned_raw, dict) else [])
            for assignee in assigned_list:
                assignee_email = assignee.get("useremail") if isinstance(assignee, dict) else None
                if assignee_email and assignee_email != sender_email:
                    NotificationService.create_notification(
                        NotificationModel(
                            recipientEmail=assignee_email,
                            senderName=sender_name,
                            taskId=str(task_id),
                            taskTitle=new_task.get("title", "Task"),
                            type="task_updated",
                            message=f"Task '{new_task.get('title', 'Task')}' was updated by {sender_name}"
                        )
                    )

            taskService._clear_task_summary_cache()
            return JSONResponse(status_code=200, content={"message": "Task updated successfully"})

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})


    @staticmethod
    def get_tasks_data_for_dashboard(payload):
        try:
            query = taskService._get_visibility_query(payload)

            # Get distinct projects efficiently
            projects = task_collection.distinct("project", query)
            summary = taskService._get_task_status_summary(
                query,
                taskService._task_summary_cache_key("dashboard", payload, query),
            )

            recent_tasks = list(
                task_collection.find(query, taskService._task_list_projection)
                .sort([("_id", -1)])
                .limit(4)
                .max_time_ms(8000)
                .allow_disk_use(True)
            )
            
            for task in recent_tasks:
                if "_id" in task:
                    task["id"] = str(task.pop("_id"))
                task = taskService._normalize_task(task)
                if "assignedTo" in task and isinstance(task["assignedTo"], dict) and "submittedDetails" in task["assignedTo"]:
                    task["assignedTo"].pop("submittedDetails")

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder(taskService._make_utc_aware({
                    **summary,
                    "distinct_projects": projects,
                    "recent_tasks": recent_tasks,
                })),
            )

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})
    @staticmethod
    def get_tasks_data_by_pagination(page, payload, sortBy='createdAt', sortDir='desc'):
        try:
            skip = int(page) * 25
            sort_field = sortBy if sortBy else 'createdAt'
            sort_direction = -1 if sortDir == 'desc' else 1

            query = taskService._get_visibility_query(payload)
            summary = taskService._get_task_status_summary(
                query,
                taskService._task_summary_cache_key("page", payload, query),
            )
            total_tasks = summary["Total_task"]

            if skip > total_tasks and total_tasks > 0:
                return JSONResponse(
                    status_code=404, content={"error": "Page not found"}
                )

            tasks = list(
                task_collection.find(query, taskService._task_list_projection)
                .sort([(sort_field, sort_direction)])
                .skip(skip)
                .limit(25)
                .max_time_ms(8000)
                .allow_disk_use(True)
            )

            for task in tasks:
                if "_id" in task:
                    task["id"] = str(task.pop("_id"))
                
                task = taskService._normalize_task(task)
                if "assignedTo" in task and isinstance(task["assignedTo"], dict) and "submittedDetails" in task["assignedTo"]:
                    task["assignedTo"].pop("submittedDetails")
            return JSONResponse(
                status_code=200,
                content=jsonable_encoder(taskService._make_utc_aware({
                    **summary,
                    "tasks": tasks,
                    "skip": skip,
                    "limit": 25,
                })),
            )

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_task_by_search_input(page, payload, input=None, status=None, project=None, assignedTo=None, Date=None, startDate=None, endDate=None, sortBy='createdAt', sortDir='desc'):
        try:
            page = int(page)
            skip = page * 25
            sort_field = sortBy if sortBy else 'createdAt'
            sort_direction = -1 if sortDir == 'desc' else 1

            input = "" if input in [None, "undefined"] else input
            status = "" if status in [None, "undefined"] else status
            project = "" if project in [None, "undefined"] else project
            assignedTo = "" if assignedTo in [None, "undefined"] else assignedTo
            search_fields = [
                "title",
                "project",
                "description",
                "priority",
                "dueDate",
                "team",
                "status",
                "CreatedBy",
                "assignedTo.useremail",
            ]
            search_query = taskService._get_visibility_query(payload)
            and_conditions = []
            if project:
                and_conditions.append({"project": {"$regex": project, "$options": "i"}})

            if status:
                and_conditions.append({"status": {"$regex": status, "$options": "i"}})

            if assignedTo:
                and_conditions.append({"assignedTo.useremail": assignedTo})

            if input:
                input_search = {
                    "$or": [
                        {field: {"$regex": input, "$options": "i"}}
                        for field in search_fields
                    ]
                }
                and_conditions.append(input_search)

            if Date:
                # If Date is provided, we can still check dueDate or createdAt. 
                # Given the user's request, let's stick to createdAt for range but maybe keep regex for dueDate if they type a specific date.
                and_conditions.append({"dueDate": {"$regex": Date, "$options": "i"}})

            if startDate or endDate:
                date_filter_conditions = []
                
                # 1. Try filtering by dueDate (string comparison)
                if startDate and endDate:
                    date_filter_conditions.append({"dueDate": {"$gte": startDate, "$lte": endDate}})
                elif startDate:
                    date_filter_conditions.append({"dueDate": {"$gte": startDate}})
                elif endDate:
                    date_filter_conditions.append({"dueDate": {"$lte": endDate}})
                
                # 2. Try filtering by createdAt (datetime comparison)
                try:
                    if startDate and endDate:
                        start_dt = datetime.strptime(startDate, "%Y-%m-%d").replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=timezone.utc)
                        end_dt = datetime.strptime(endDate, "%Y-%m-%d").replace(hour=23, minute=59, second=59, microsecond=999999, tzinfo=timezone.utc)
                        date_filter_conditions.append({"createdAt": {"$gte": start_dt, "$lte": end_dt}})
                    elif startDate:
                        start_dt = datetime.strptime(startDate, "%Y-%m-%d").replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=timezone.utc)
                        date_filter_conditions.append({"createdAt": {"$gte": start_dt}})
                    elif endDate:
                        end_dt = datetime.strptime(endDate, "%Y-%m-%d").replace(hour=23, minute=59, second=59, microsecond=999999, tzinfo=timezone.utc)
                        date_filter_conditions.append({"createdAt": {"$lte": end_dt}})
                except Exception:
                    pass

                if date_filter_conditions:
                    and_conditions.append({"$or": date_filter_conditions})

            if and_conditions:
                if "$and" in search_query:
                    search_query["$and"].extend(and_conditions)
                else:
                    search_query["$and"] = and_conditions

            summary = taskService._get_task_status_summary(
                search_query,
                taskService._task_summary_cache_key("search", payload, search_query),
            )
            total_tasks = summary["Total_task"]

            if total_tasks == 0:
                return JSONResponse(
                    status_code=200,
                    content=jsonable_encoder(taskService._make_utc_aware({
                        **summary,
                        "tasks": [],
                        "skip": skip,
                        "limit": 25,
                    })),
                )

            if skip >= total_tasks:
                return JSONResponse(
                    status_code=404, content={"error": "Page not found"}
                )

            tasks = list(
                task_collection.find(search_query, taskService._task_list_projection)
                .sort([(sort_field, sort_direction)])
                .skip(skip)
                .limit(25)
                .max_time_ms(8000)
                .allow_disk_use(True)
            )
            for task in tasks:
                if "_id" in task:
                    task["id"] = str(task.pop("_id"))
                
                task = taskService._normalize_task(task)
                if "assignedTo" in task and isinstance(task["assignedTo"], dict) and "submittedDetails" in task["assignedTo"]:
                    task["assignedTo"].pop("submittedDetails")

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder(taskService._make_utc_aware({
                    **summary,
                    "tasks": tasks,
                    "skip": skip,
                    "limit": 25,
                })),
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_tasks_data_by_project(payload):
        try:
            query = taskService._get_visibility_query(payload)

            pipeline = [
                {"$match": query},
                {"$group": {
                    "_id": {"project": "$project", "status": "$status"},
                    "count": {"$sum": 1},
                }},
            ]

            project_map = {}
            total_completed = 0
            total_in_progress = 0

            for item in task_collection.aggregate(pipeline):
                project_name = item.get("_id", {}).get("project") or "Unassigned"
                status = item.get("_id", {}).get("status")
                count = item.get("count", 0)

                project = project_map.setdefault(project_name, {
                    "ProjectName": project_name,
                    "TotalTasks": 0,
                    "CompletedTasks": 0,
                    "InProgressTasks": 0,
                    "OverdueTasks": 0,
                    "ClosedTasks": 0,
                })
                project["TotalTasks"] += count

                normalized_status = (status or "").strip().lower()
                if normalized_status == "completed":
                    project["CompletedTasks"] += count
                    total_completed += count
                elif normalized_status == "in progress":
                    project["InProgressTasks"] += count
                    total_in_progress += count
                elif normalized_status == "over due":
                    project["OverdueTasks"] += count
                elif normalized_status == "closed":
                    project["ClosedTasks"] += count

            filtered_projects = sorted(
                project_map.values(),
                key=lambda project: project["ProjectName"].lower(),
            )

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder(taskService._make_utc_aware({
                    "Total_Project": len(filtered_projects),
                    "Completed_tasks": total_completed,
                    "InProgressTasks": total_in_progress,
                    "projects": filtered_projects,
                })),
            )

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    
    
    @staticmethod
    def get_task_by_id(task_id):
        try:
            if len(task_id) == 24:
                task = task_collection.find_one({"_id": task_id})
            else:
                # Support lookup by short ID prefix (e.g. 8 chars)
                task = task_collection.find_one({"$expr": {"$eq": [{"$substrCP": [{"$toString": "$_id"}, 0, len(task_id)]}, task_id]}})
                
            if task == None:
                return JSONResponse(
                    status_code=404, content={"error": "Task not found"}
                )
            
            task = taskService._normalize_task(task)
            assigned_to = task.get("assignedTo", {})
            
            task["id"] = str(task.pop("_id"))
            
            return JSONResponse(status_code=200, content=jsonable_encoder(taskService._make_utc_aware({"task": task})))
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def delete_task(task_id, payload=None):
        try:
            existing_task = task_collection.find_one({"_id": task_id})
            if not existing_task:
                return JSONResponse(
                    status_code=404, content={"error": "Task not found"}
                )

            result = task_collection.delete_one({"_id": task_id})
            if result.deleted_count == 0:
                return JSONResponse(
                    status_code=404, content={"error": "Task not found"}
                )

            sender_name = (payload.get("userName") or payload.get("email")) if payload else "Admin"
            sender_email = payload.get("email") if payload else None
            task_title = existing_task.get("title", "Task")
            assigned_raw = existing_task.get("assignedTo")
            assigned_list = assigned_raw if isinstance(assigned_raw, list) else ([assigned_raw] if isinstance(assigned_raw, dict) else [])
            for assignee in assigned_list:
                assignee_email = assignee.get("useremail") if isinstance(assignee, dict) else None
                if assignee_email and assignee_email != sender_email:
                    NotificationService.create_notification(
                        NotificationModel(
                            recipientEmail=assignee_email,
                            senderName=sender_name,
                            taskId=str(task_id),
                            taskTitle=task_title,
                            type="task_deleted",
                            message=f"Task '{task_title}' was deleted by {sender_name}"
                        )
                    )

            taskService._clear_task_summary_cache()
            return JSONResponse(
                status_code=200, content={"message": "Task deleted successfully"}
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    # @staticmethod
    # def update_user_submittion(task_id, user):
    #     try:
    #         task = task_collection.update_one(
    #             {"_id": task_id}, {"$set": {"assignedTo": user}}
    #         )
    #         if task.modified_count == 0:
    #             return JSONResponse(
    #                 status_code=404, content={"error": "Task not found"}
    #             )
    #         return JSONResponse(
    #             status_code=200, content={"message": "Task updated successfully"}
    #         )
    #     except Exception as e:
    #         return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def update_user_submittion(task_id, submitted_details: SubmittedDetails):
        try:
            # Dump with exclude_unset to allow partial updates
            new_Submission = submitted_details.model_dump(exclude_unset=True)
            new_Submission["submittedDate"] = datetime.now(timezone.utc).isoformat()
            
            # Explicitly remove comments to prevent overwriting them (comments handled by update_user_comments)
            if "comments" in new_Submission:
                del new_Submission["comments"]

            # Get existing task for time aggregation and status update
            existing_task = task_collection.find_one({"_id": task_id})
            if not existing_task:
                return JSONResponse(status_code=404, content={"error": "Task not found"})

            assigned_to_prefix = taskService._get_assigned_to_update_prefix(existing_task)
            assigned_to_data = taskService._get_assigned_to_data(existing_task)

            # Check if submittedDetails is null to avoid MongoDB update error on dot notation
            existing_submitted = assigned_to_data.get("submittedDetails")
            
            if existing_submitted is None:
                # Initialize the full object if it's null in DB
                # We use the provided updates and let the model fill in defaults
                full_submission_obj = SubmittedDetails(**new_Submission)
                update_query = {
                    f"{assigned_to_prefix}.submittedDetails": full_submission_obj.model_dump()
                }
            else:
                # Prepare updates for the nested submission details using dot notation
                update_query = {
                    f"{assigned_to_prefix}.submittedDetails.{key}": value
                    for key, value in new_Submission.items()
                }

            # Prepare updates for root task fields
            if "spentTime" in new_Submission and new_Submission["spentTime"] > 0:
                current_spent = existing_task.get("spentTime") or 0
                new_total_spent = current_spent + new_Submission["spentTime"]
                update_query["spentTime"] = new_total_spent
                
                # Update remaining work
                work_est = existing_task.get("workEstimate")
                if work_est is None:
                    work_est = existing_task.get("estimateTime")
                
                try:
                    work_est_val = float(work_est) if work_est else 0
                except (ValueError, TypeError):
                    work_est_val = 0
                
                update_query["remainingWork"] = max(0, work_est_val - new_total_spent)

            curr_time = datetime.now(timezone.utc)
            selected_status = (new_Submission.get("status") or existing_task.get("status") or "").strip()
            if selected_status:
                update_query["status"] = selected_status

            selected_status_lower = selected_status.lower()
            if selected_status_lower == "completed":
                update_query["actualEndDate"] = curr_time
                if not existing_task.get("actualStartDate"):
                    update_query["actualStartDate"] = existing_task.get("plannedStartDate") or curr_time
            elif selected_status_lower == "in progress" and not existing_task.get("actualStartDate"):
                update_query["actualStartDate"] = existing_task.get("plannedStartDate") or curr_time

            result = task_collection.update_one(
                {"_id": task_id},
                {"$set": update_query},
            )
            if result.modified_count == 0 and result.matched_count == 0:
                return JSONResponse(
                    status_code=404, content={"error": "Task not found or no changes made"}
                )
            taskService._clear_task_summary_cache()
            
            # Notify task owner
            existing_task = task_collection.find_one({"_id": task_id})
            if existing_task:
                creator_id = existing_task.get("CreatedBy")
                recipient_email = creator_id
                
                # If CreatedBy is not an email, try to find the user's email by name
                if creator_id and "@" not in creator_id:
                    user_doc = user_collection.find_one({"userName": creator_id})
                    if user_doc:
                        recipient_email = user_doc.get("email")

                if recipient_email and recipient_email != assigned_to_data.get("useremail"):
                    notification = NotificationModel(
                        recipientEmail=recipient_email,
                        senderName=assigned_to_data.get("userName", "User"),
                        taskId=str(task_id),
                        taskTitle=existing_task.get("title", "Task"),
                        type="update",
                        message=f"updated the task: {existing_task.get('title')}"
                    )
                    NotificationService.create_notification(notification)

                # Notify Admins
                taskService._notify_admins(
                    sender_name=assigned_to_data.get("userName", "User"),
                    task_id=task_id,
                    task_title=existing_task.get("title", "Task"),
                    type="submission",
                    message=f"submitted work for {existing_task.get('title')}"
                )

                # Support @Mentions in the submission description
                taskService._handle_mentions(
                    text=new_Submission.get("description"),
                    sender_name=assigned_to_data.get("userName", "User"),
                    task_id=task_id,
                    task_title=existing_task.get("title", "Task"),
                    context="work submission",
                    notified_emails={recipient_email} if recipient_email else None
                )

            return JSONResponse(
                status_code=200, content={"message": "Task submitted successfully"}
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def update_user_comments(task_id, comments: list[CommentsObj]):
        try:
            existing_task = task_collection.find_one({"_id": task_id})

            if not existing_task:
                return JSONResponse(status_code=404, content={"error": "Task not found"})

            # Convert Pydantic objects to dicts for MongoDB serialization
            serialized_comments = [c.model_dump() for c in comments]
            assigned_to_prefix = taskService._get_assigned_to_update_prefix(existing_task)
            
            # Check if submittedDetails is null to avoid MongoDB update error
            task = taskService._normalize_task(existing_task)
            assigned_to = task.get("assignedTo", {})
            submitted_details = assigned_to.get("submittedDetails")

            if submitted_details is None:
                # Initialize the full object if it's null
                new_details = SubmittedDetails(comments=comments)
                update_query = {"$set": {f"{assigned_to_prefix}.submittedDetails": new_details.model_dump()}}
            else:
                # Use dot notation to update ONLY comments if structure exists
                update_query = {"$set": {f"{assigned_to_prefix}.submittedDetails.comments": serialized_comments}}

            task_collection.update_one(
                {"_id": task_id},
                update_query,
            )
            
            # Notify task owner if someone else commented
            last_comment = serialized_comments[-1]
            if existing_task:
                commenter_name = last_comment.get("name")
                comment_text = last_comment.get("comment", "")
                print(f"[COMMENT DEBUG] New comment from {commenter_name}: {comment_text}")
                
                # 1. Handle @Mentions
                notified_emails = taskService._handle_mentions(
                    text=comment_text,
                    sender_name=commenter_name,
                    task_id=task_id,
                    task_title=existing_task.get("title", "Task"),
                    context="comment"
                )

                # 2. Notify Creator and Assignee
                creator_email = existing_task.get("CreatedBy")
                # Resolve creator email if it's a legacy name
                if creator_email and "@" not in creator_email:
                    user_doc = user_collection.find_one({"userName": creator_email})
                    if user_doc: creator_email = user_doc.get("email")
                
                assignee_data = taskService._get_assigned_to_data(existing_task)
                assignee_email = assignee_data.get("useremail") or assignee_data.get("email")
                
                # Recipients should include both Creator and Assignee
                recipients = []
                if creator_email: recipients.append(creator_email)
                if assignee_email: recipients.append(assignee_email)

                for recipient in recipients:
                    if recipient and recipient != commenter_name and recipient not in notified_emails:
                        notification = NotificationModel(
                            recipientEmail=recipient,
                            senderName=commenter_name,
                            taskId=str(task_id),
                            taskTitle=existing_task.get("title", "Task"),
                            type="comment",
                            message=f"added a comment"
                        )
                        NotificationService.create_notification(notification)
                        notified_emails.add(recipient)

                # 3. Notify Admins
                taskService._notify_admins(
                    sender_name=commenter_name,
                    task_id=task_id,
                    task_title=existing_task.get("title", "Task"),
                    type="comment",
                    message=f"added a comment to {existing_task.get('title')}"
                )

            return JSONResponse(
                status_code=200, content={"message": "Comment added successfully"}
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod 
    def update_task_status(task_id, status):
        try:
            existing_task = task_collection.find_one({"_id": task_id})

            if not existing_task:
                return JSONResponse(status_code=404, content={"message": "Task not found"})

            # Convert new task data to dictionary
            new_task = existing_task.copy()
            curr_time = datetime.now(timezone.utc)
            new_task["updatedAt"] = curr_time
            new_task["status"] = status 

            # Update execution dates based on status
            new_status_lower = status.strip().lower()
            if new_status_lower == "in progress":
                if not existing_task.get("actualStartDate"):
                    new_task["actualStartDate"] = curr_time
            elif new_status_lower in ["completed", "closed"]:
                new_task["actualEndDate"] = curr_time
                if not existing_task.get("actualStartDate"):
                    new_task["actualStartDate"] = existing_task.get("plannedStartDate") or curr_time
            # Preserve submittedDetails if it's missing from the update request
            if "submittedDetails" not in new_task:
                new_task["submittedDetails"] = existing_task.get("submittedDetails", {})

            # Perform the update
            result = task_collection.update_one(
                {"_id": task_id}, {"$set": new_task}
            )

            # Notify task owner or assignee
            creator_id = existing_task.get("CreatedBy")
            recipient_email = creator_id
            
            # If CreatedBy is not an email, try to find the user's email by name
            if creator_id and "@" not in creator_id:
                user_doc = user_collection.find_one({"userName": creator_id})
                if user_doc:
                    recipient_email = user_doc.get("email")

            if recipient_email:
                notification = NotificationModel(
                    recipientEmail=recipient_email,
                    senderName="System",
                    taskId=str(task_id),
                    taskTitle=existing_task.get("title", "Task"),
                    type="status",
                    message=f"Status changed to {status}"
                )
                NotificationService.create_notification(notification)
            
            # Notify Admins
            taskService._notify_admins(
                sender_name="System",
                task_id=task_id,
                task_title=existing_task.get("title", "Task"),
                type="status",
                message=f"Status of {existing_task.get('title')} changed to {status}"
            )
            
            taskService._clear_task_summary_cache()
            return JSONResponse(
                status_code=200, content={"message": "Task status updated successfully"}
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def update_task_spent_time(task_id, spent_time_data: UpdateSpentTimeModel, payload):
        try:
            existing_task = task_collection.find_one({"_id": task_id})

            if not existing_task:
                return JSONResponse(status_code=404, content={"message": "Task not found"})

            user_email = payload.get("email")
            creator_value = existing_task.get("CreatedBy")
            
            # Normalize assigned email for check
            assigned_data = taskService._get_assigned_to_data(existing_task)
            assigned_email = assigned_data.get("useremail")
            
            admin_data = list(Admin_collection.find({"email": user_email}))
            is_admin = bool(admin_data)
            is_creator = creator_value == user_email
            is_assignee = assigned_email == user_email

            if not is_creator and creator_value and "@" not in creator_value:
                creator_doc = user_collection.find_one({"userName": creator_value})
                is_creator = creator_doc is not None and creator_doc.get("email") == user_email

            if not is_admin and not is_creator and not is_assignee:
                return JSONResponse(status_code=403, content={"message": "Not allowed to update spent time"})

            added_hours = max(0, float(spent_time_data.spentTime or 0))
            current_total_spent = float(existing_task.get("spentTime") or 0)
            new_total_spent = current_total_spent + added_hours
            
            work_estimate = existing_task.get("workEstimate")
            if work_estimate is None:
                work_estimate = existing_task.get("estimateTime")

            try:
                work_estimate_value = float(work_estimate or 0)
            except (TypeError, ValueError):
                work_estimate_value = 0

            # Create history entry
            history_entry = {
                "date": spent_time_data.date or datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                "hours": added_hours,
                "comment": spent_time_data.comment or "",
                "user": user_email,
                "createdAt": datetime.now(timezone.utc)
            }

            update_query = {
                "$set": {
                    "spentTime": new_total_spent,
                    "remainingWork": max(0, work_estimate_value - new_total_spent),
                    "updatedAt": datetime.now(timezone.utc)
                }
            }

            if existing_task.get("spentTimeHistory") is None:
                # If null in DB, set it as an array with the first entry
                update_query["$set"]["spentTimeHistory"] = [history_entry]
            else:
                # If exists, push the new entry
                update_query["$push"] = {"spentTimeHistory": history_entry}

            task_collection.update_one(
                {"_id": task_id},
                update_query
            )

            return JSONResponse(
                status_code=200,
                content={
                    "message": "Spent time logged successfully",
                    "spentTime": new_total_spent,
                    "remainingWork": max(0, work_estimate_value - new_total_spent),
                },
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def export_tasks_to_excel(payload, page=None, input=None, status=None, project=None, assignedTo=None, startDate=None, endDate=None, sortBy='createdAt', sortDir='desc'):
        try:
            user_email = payload.get("email")
            sort_field = sortBy if sortBy else 'createdAt'
            sort_direction = -1 if sortDir == 'desc' else 1

            
            # Reconstruct the same query logic as search
            query = taskService._get_visibility_query(payload)
            
            # Apply filters if search parameters are provided
            and_conditions = []
            if project and project != "undefined":
                and_conditions.append({"project": {"$regex": project, "$options": "i"}})
            if status and status != "undefined":
                and_conditions.append({"status": {"$regex": status, "$options": "i"}})
            if assignedTo and assignedTo != "undefined":
                and_conditions.append({"assignedTo.useremail": assignedTo})
            if input and input != "undefined":
                search_fields = ["title", "project", "description", "priority", "dueDate", "team", "status", "CreatedBy", "assignedTo.useremail"]
                input_search = {
                    "$or": [{field: {"$regex": input, "$options": "i"}} for field in search_fields]
                }
                and_conditions.append(input_search)
            
            if startDate or endDate:
                date_filter_conditions = []
                
                # 1. Filter by dueDate (string)
                if startDate and endDate:
                    date_filter_conditions.append({"dueDate": {"$gte": startDate, "$lte": endDate}})
                elif startDate:
                    date_filter_conditions.append({"dueDate": {"$gte": startDate}})
                elif endDate:
                    date_filter_conditions.append({"dueDate": {"$lte": endDate}})
                
                # 2. Filter by createdAt (datetime)
                try:
                    if startDate and endDate:
                        start_dt = datetime.strptime(startDate, "%Y-%m-%d").replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=timezone.utc)
                        end_dt = datetime.strptime(endDate, "%Y-%m-%d").replace(hour=23, minute=59, second=59, microsecond=999999, tzinfo=timezone.utc)
                        date_filter_conditions.append({"createdAt": {"$gte": start_dt, "$lte": end_dt}})
                    elif startDate:
                        start_dt = datetime.strptime(startDate, "%Y-%m-%d").replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=timezone.utc)
                        date_filter_conditions.append({"createdAt": {"$gte": start_dt}})
                    elif endDate:
                        end_dt = datetime.strptime(endDate, "%Y-%m-%d").replace(hour=23, minute=59, second=59, microsecond=999999, tzinfo=timezone.utc)
                        date_filter_conditions.append({"createdAt": {"$lte": end_dt}})
                except Exception:
                    pass

                if date_filter_conditions:
                    and_conditions.append({"$or": date_filter_conditions})

            if and_conditions:
                if "$and" in query:
                    query["$and"].extend(and_conditions)
                else:
                    query["$and"] = and_conditions

            tasks = list(task_collection.find(query).sort([(sort_field, sort_direction)]).allow_disk_use(True))
            
            # Prepare data for DataFrame
            export_data = []
            
            def clean_html(text):
                if not text:
                    return ""
                # Convert <a> tags to "Text (URL)"
                text = re.sub(r'<a\s+[^>]*?href="([^"]*)"[^>]*>(.*?)</a>', r'\2 (\1)', str(text))
                
                # Convert <img> tags to "[Image: URL]" or "[Base64 Image]"
                def replace_img(match):
                    src = match.group(1)
                    if src.startswith('data:image'):
                        return '[Base64 Image]'
                    return f'[Image: {src}]'
                
                text = re.sub(r'<img\s+[^>]*?src="([^"]*)"[^>]*>', replace_img, text)

                # Replace <br> and <p> with newlines
                text = re.sub(r'<br\s*/?>', '\n', text)
                text = re.sub(r'</p>', '\n', text)
                # Strip remaining HTML tags
                clean = re.sub(r'<[^>]+>', '', text)
                # Handle common HTML entities
                entities = {
                    '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>',
                    '&quot;': '"', '&#39;': "'", '&rsquo;': "'", '&lsquo;': "'",
                    '&rdquo;': '"', '&ldquo;': '"'
                }
                for entity, replacement in entities.items():
                    clean = clean.replace(entity, replacement)
                return clean.strip()

            def get_images(text):
                if not text:
                    return []
                return re.findall(r'<img\s+[^>]*?src="([^"]*)"[^>]*>', str(text))

            import base64
            from io import BytesIO
            import requests
            from PIL import Image as PILImage
            from openpyxl.drawing.image import Image as XLImage

            def process_image(src):
                try:
                    if src.startswith('data:image'):
                        header, encoded = src.split(",", 1)
                        img_data = base64.b64decode(encoded)
                        img_file = BytesIO(img_data)
                    else:
                        res = requests.get(src, timeout=3)
                        if res.status_code == 200:
                            img_file = BytesIO(res.content)
                        else:
                            return None
                    
                    pil_img = PILImage.open(img_file)
                    if pil_img.mode in ("RGBA", "P"):
                        pil_img = pil_img.convert("RGB")
                    
                    # Resize to fit in Excel (max width 200px)
                    max_width = 200
                    if pil_img.width > max_width:
                        aspect_ratio = pil_img.height / pil_img.width
                        new_height = int(max_width * aspect_ratio)
                        pil_img = pil_img.resize((max_width, new_height), PILImage.LANCZOS)
                    
                    out_file = BytesIO()
                    pil_img.save(out_file, format="JPEG")
                    out_file.seek(0)
                    return XLImage(out_file)
                except:
                    return None

            for task in tasks:
                assigned_to = taskService._get_assigned_to_data(task)
                submitted_details = assigned_to.get("submittedDetails", {})
                
                # Format comments and collect images
                comments_list = submitted_details.get("comments", [])
                formatted_comments = "\n".join([clean_html(c.get("comment", "")) for c in comments_list])
                
                all_images = {
                    "Description": get_images(task.get("description")),
                    "Submission Description": get_images(submitted_details.get("description")),
                    "Comments": [img for c in comments_list for img in get_images(c.get("comment", ""))]
                }
                
                export_data.append({
                    "Task ID": str(task.get("_id")),
                    "Title": task.get("title"),
                    "Project": task.get("project"),
                    "Description": clean_html(task.get("description")),
                    "Priority": task.get("priority"),
                    "Status": task.get("status"),
                    "Due Date": task.get("dueDate"),
                    "Created By": task.get("CreatedBy"),
                    "Assigned To": assigned_to.get("userName") or assigned_to.get("useremail") or "Not assigned",
                    "Submission Description": clean_html(submitted_details.get("description")),
                    "Comments": formatted_comments,
                    "Work Estimate (h)": task.get("workEstimate") or 0,
                    "Spent Time (h)": task.get("spentTime") or 0,
                    "Remaining Work (h)": task.get("remainingWork") or 0,
                    "Created At": task.get("createdAt").strftime("%Y-%m-%d %H:%M:%S") if isinstance(task.get("createdAt"), datetime) else task.get("createdAt"),
                    "_images": all_images
                })
            
            from openpyxl import Workbook
            from openpyxl.styles import Alignment
            
            wb = Workbook()
            ws = wb.active
            ws.title = 'Tasks'
            
            if export_data:
                headers_list = [h for h in export_data[0].keys() if not h.startswith("_")]
                ws.append(headers_list)
                
                for row_idx, row_data in enumerate(export_data, 2):
                    ws.append([row_data.get(h, "") for h in headers_list])
                    
                    # Handle images
                    current_images = row_data.get("_images", {})
                    max_row_height = 15 # Default
                    
                    for col_idx, header in enumerate(headers_list, 1):
                        if header in current_images and current_images[header]:
                            column_letter = ws.cell(row=row_idx, column=col_idx).column_letter
                            y_offset = 0
                            
                            # Only process up to 3 images per cell to keep file size reasonable
                            for src in current_images[header][:3]:
                                xl_img = process_image(src)
                                if xl_img:
                                    # Anchor image to the cell
                                    xl_img.anchor = f"{column_letter}{row_idx}"
                                    ws.add_image(xl_img)
                                    # Approximate row height (Excel height units are roughly 0.75 pixels)
                                    y_offset += (xl_img.height * 0.75) + 5
                            
                            max_row_height = max(max_row_height, y_offset + 20)
                    
                    if max_row_height > 15:
                        ws.row_dimensions[row_idx].height = min(max_row_height, 400) # Max height 400

                # Adjust column widths and alignment
                for col_idx, col in enumerate(ws.columns, 1):
                    max_length = 0
                    column_letter = col[0].column_letter
                    header_name = headers_list[col_idx - 1]
                    
                    if header_name in ["Description", "Submission Description", "Comments"]:
                        ws.column_dimensions[column_letter].width = 60
                    else:
                        for cell in col:
                            if cell.value:
                                val_len = len(str(cell.value))
                                if val_len > max_length:
                                    max_length = val_len
                        ws.column_dimensions[column_letter].width = min(max_length + 2, 60)
                    
                    for cell in col:
                        cell.alignment = Alignment(wrap_text=True, vertical='top')
            else:
                ws.append(["No data found"])
            
            output = io.BytesIO()
            wb.save(output)
            
            output.seek(0)
            
            headers = {
                'Content-Disposition': 'attachment; filename="tasks_export.xlsx"'
            }
            return StreamingResponse(
                output,
                media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                headers=headers
            )
            
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def update_task_subtasks(task_id, subTasks: list[SubTaskModel]):
        try:
            existing_task = task_collection.find_one({"_id": task_id})

            if not existing_task:
                return JSONResponse(status_code=404, content={"message": "Task not found"})

            serialized_subtasks = [st.model_dump() for st in subTasks]

            result = task_collection.update_one(
                {"_id": task_id}, 
                {"$set": {"subTasks": serialized_subtasks, "updatedAt": datetime.now(timezone.utc)}}
            )

            taskService._clear_task_summary_cache()
            return JSONResponse(
                status_code=200, content={"message": "Subtasks updated successfully"}
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})
