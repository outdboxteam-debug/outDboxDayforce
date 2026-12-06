from database import Leave_collection
from models.leave_models import LeaveRequestModel
from fastapi.responses import JSONResponse
from fastapi import BackgroundTasks
from datetime import datetime, timezone
from bson import ObjectId
from utils.email_utils import send_leave_email_background, send_leave_status_email_background

class LeaveService:

    @staticmethod
    def submit_leave_request(leave_data: LeaveRequestModel, background_tasks: BackgroundTasks = None):
        try:
            leave_dict = leave_data.model_dump()
            leave_dict["createdAt"] = datetime.now(timezone.utc).isoformat()
            leave_dict["updatedAt"] = datetime.now(timezone.utc).isoformat()
            
            result = Leave_collection.insert_one(leave_dict)
            
            if result.inserted_id:
                if background_tasks:
                    background_tasks.add_task(send_leave_email_background, leave_dict)
                return JSONResponse(
                    status_code=201,
                    content={"message": "Leave request submitted successfully", "id": str(result.inserted_id)}
                )
            else:
                return JSONResponse(status_code=500, content={"error": "Failed to submit leave request"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_leave_stats(role: str, user_email: str = None):
        try:
            if role == 'Admin':
                today_start = datetime.now(timezone.utc).date().isoformat()
                # Simple logic for now, can be improved with precise date filtering
                today_requests = Leave_collection.count_documents({"startDate": {"$gte": today_start}}) 
                pending_requests = Leave_collection.count_documents({"status": "Pending"})
                approved_requests = Leave_collection.count_documents({"status": "Approved"})
                total_requests = Leave_collection.count_documents({})
                pipeline_unpaid = [{"$match": {"status": "Approved", "type": "Unpaid"}}, {"$group": {"_id": None, "total": {"$sum": "$days"}}}]
                res_unpaid = list(Leave_collection.aggregate(pipeline_unpaid))
                admin_unpaid = res_unpaid[0]["total"] if res_unpaid else 0

                pipeline_opt = [{"$match": {"status": "Approved", "type": {"$in": ["Optional", "Floating/Optional Leave"]}}}, {"$group": {"_id": None, "total": {"$sum": "$days"}}}]
                res_opt = list(Leave_collection.aggregate(pipeline_opt))
                admin_opt = res_opt[0]["total"] if res_opt else 0
                
                return {
                    "isAdmin": True,
                    "todayLeaveRequests": today_requests,
                    "pendingRequests": pending_requests,
                    "approveRequests": approved_requests,
                    "TotalLeavesRequests": total_requests,
                    "unpaidLeavesTaken": admin_unpaid,
                    "optionalLeavesTaken": admin_opt
                }
            else:
                # Employee Stats
                if not user_email:
                     return JSONResponse(status_code=400, content={"error": "User email is required for employee stats"})

                pipeline = [
                    {
                        "$match": {
                            "email": user_email,
                            "status": "Approved",
                            "type": {"$nin": ["Unpaid", "Optional"]}
                        }
                    },
                    {
                        "$group": {
                            "_id": None,
                            "total_days": {"$sum": "$days"}
                        }
                    }
                ]
                result = list(Leave_collection.aggregate(pipeline))
                leave_taken = result[0]["total_days"] if result else 0
                
                pipeline_paid = [
                    {
                        "$match": {
                            "email": user_email,
                            "status": "Approved",
                            "type": "Paid"
                        }
                    },
                    {
                        "$group": {
                            "_id": None,
                            "total_paid": {"$sum": "$days"}
                        }
                    }
                ]
                result_paid = list(Leave_collection.aggregate(pipeline_paid))
                paid_leave_taken = result_paid[0]["total_paid"] if result_paid else 0
                
                pending_requests = Leave_collection.count_documents({"email": user_email, "status": "Pending"})
                
                # Hardcoded logic for now as per requirements, real logic would calculate remaining from total entitlement
                total_leave = 15 
                remaining_leave = total_leave - paid_leave_taken

                pipeline_unpaid_emp = [
                    {"$match": {"email": user_email, "status": "Approved", "type": "Unpaid"}},
                    {"$group": {"_id": None, "total": {"$sum": "$days"}}}
                ]
                res_unpaid_emp = list(Leave_collection.aggregate(pipeline_unpaid_emp))
                emp_unpaid = res_unpaid_emp[0]["total"] if res_unpaid_emp else 0

                pipeline_opt_emp = [
                    {"$match": {"email": user_email, "status": "Approved", "type": {"$in": ["Optional", "Floating/Optional Leave"]}}},
                    {"$group": {"_id": None, "total": {"$sum": "$days"}}}
                ]
                res_opt_emp = list(Leave_collection.aggregate(pipeline_opt_emp))
                emp_opt = res_opt_emp[0]["total"] if res_opt_emp else 0

                return {
                    "isAdmin": False,
                    "leaveTaken": leave_taken,
                    "paidLeaveTaken": paid_leave_taken,
                    "remainingLeave": remaining_leave,
                    "totalLeave": total_leave,
                    "pendingRequests": pending_requests,
                    "unpaidLeavesTaken": emp_unpaid,
                    "optionalLeavesTaken": emp_opt
                }
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_leave_analytics(role: str, user_email: str = None):
        try:
            current_year = str(datetime.now(timezone.utc).year)
            
            # Leave Trends (Monthly for current year)
            if role == 'Admin':
                pipeline_trends = [
                    {
                        "$match": {
                            "startDate": {"$regex": f"^{current_year}"} 
                        }
                },
                {
                    "$project": {
                        "month": {"$substr": ["$startDate", 5, 2]} 
                    }
                },
                {
                    "$group": {
                        "_id": "$month",
                        "count": {"$sum": 1}
                    }
                }
            ]
            else:
                pipeline_trends = [
                    {
                        "$match": {
                            "email": user_email
                        }
                    },
                    {
                        "$match": {
                            "startDate": {"$regex": f"^{current_year}"} 
                        }
                    },
                    {
                         "$project": {
                            "month": {"$substr": ["$startDate", 5, 2]} 
                        }
                    },
                    {
                        "$group": {
                        "_id": "$month",
                        "count": {"$sum": 1}
                    }
                    }
                ]
                        
            trends_data = list(Leave_collection.aggregate(pipeline_trends))
            
            trends_dict = {item["_id"]: item["count"] for item in trends_data}
            # print(trends_dict)
            months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
            leave_trends = []
            
            for i, month_name in enumerate(months):
                month_num = f"{i+1:02d}"
                leave_trends.append({
                    "name": month_name,
                    "leaves": trends_dict.get(month_num, 0)
                })

            # Leave Composition (By Type)
            if role == 'Admin':
                pipeline_composition = [
                    {
                        "$group": {
                            "_id": "$type",
                            "count": {"$sum": 1}
                    }
                }
            ]
            else:
                pipeline_composition = [
                    {
                        "$match": {
                            "email": user_email
                        }
                    },
                    {
                        "$group": {
                            "_id": "$type",
                            "count": {"$sum": 1}
                    }
                }
            ]
            composition_data = list(Leave_collection.aggregate(pipeline_composition))
            
            color_map = {
                'Medical': '#EF4444', # Red
                'Sick': '#3B82F6',    # Blue
                'Paid': '#10B981',    # Green
                'Unpaid': '#F59E0B'   # Yellow
            }
            default_color = '#6B7280' # Gray

            leave_composition = []
            for item in composition_data:
                leave_type = item["_id"]
                leave_composition.append({
                    "name": leave_type, 
                    "value": item["count"], 
                    "color": color_map.get(leave_type, default_color)
                })

            return {
                "leaveTrends": leave_trends,
                "leaveComposition": leave_composition
            }
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_leave_requests(role: str = 'Admin', user_email: str = None, startDate=None, endDate=None):
        try:
            query = {}
            if role != 'Admin' and user_email:
                query["email"] = user_email
            
            if startDate and endDate:
                query["startDate"] = {"$gte": startDate, "$lte": endDate}
            elif startDate:
                query["startDate"] = {"$gte": startDate}
            elif endDate:
                query["startDate"] = {"$lte": endDate}
            
            leaves = list(Leave_collection.find(query).sort("createdAt", -1).allow_disk_use(True))
            
            leave_list = []
            for leave in leaves:
                leave["id"] = str(leave.pop("_id"))
                # Add helper booleans for frontend
                leave["isPending"] = leave["status"] == "Pending"
                leave["isApproved"] = leave["status"] == "Approved"
                leave["isRejected"] = leave["status"] == "Rejected"
                # Ensure days calculation if needed, or leave it to frontend. 
                # For now just passing what is in DB plus id and helpers.
                leave_list.append(leave)
                
            return leave_list
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def update_leave_status(leave_id: str, status: str, background_tasks: BackgroundTasks = None, approver: str = "an Admin"):
        try:
            result = Leave_collection.update_one(
                {"_id": ObjectId(leave_id)},
                {"$set": {"status": status, "updatedAt": datetime.now(timezone.utc).isoformat()}}
            )
            
            if result.modified_count == 1:
                if background_tasks:
                    leave_record = Leave_collection.find_one({"_id": ObjectId(leave_id)})
                    if leave_record:
                        background_tasks.add_task(send_leave_status_email_background, leave_record, status, approver)
                return JSONResponse(status_code=200, content={"message": f"Leave request {leave_id} updated to {status}"})
            else:
                return JSONResponse(status_code=404, content={"error": "Leave request not found or status unchanged"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

leaveService = LeaveService()
