from database import Attendance_collection, Admin_collection, notification_collection
from models.notification_models import NotificationModel
from services.notification_service import NotificationService
from datetime import datetime
import pytz
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder

IST = pytz.timezone("Asia/Kolkata")  # Set Indian Standard Time (IST)


class AttendanceService:
    @staticmethod
    def addTodayDate(payload):
        try:
            
            now = datetime.now(IST)
            date_today = now.strftime("%Y-%m-%d")
            Existing_Entry = Attendance_collection.find_one(
                {
                    "userdetails.id": payload["user_id"],
                    "Date": date_today,  # Checks if checkIN exists
                }
            )
            if Existing_Entry:
                return False
            user_details = {
                "email": payload["email"],
                "id": payload["user_id"],
            }
            attendance_data = {
                "userdetails": user_details,
                "checkIN": None,
                "Date": date_today,
                "checkout": None,
                "TotalHours": None,
                "status": None,
            }
            Attendance_collection.insert_one(attendance_data)
            return True
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def checkin(payload):
        try:
            now = datetime.now(IST)
            checkin_time = now.strftime("%H:%M:%S")
            date_today = now.strftime("%Y-%m-%d")
            user_details = {
                "email": payload["email"],
                "id": payload["user_id"],
            }

            Existing_Entry = Attendance_collection.find_one(
                {
                    "userdetails.id": payload["user_id"],
                    "Date": date_today,  # Checks if checkIN exists
                }
            )
            if Existing_Entry["checkIN"] is not None:
                return JSONResponse(    
                    status_code=400, content={"error": "You have already checked out"}
                )
            status = "Present"
            if now.hour >= 10:
                status = "Late"
            attendance_data = {
                "userdetails": user_details,
                "checkIN": checkin_time,
                "Date":date_today,
                "checkout": None,
                "TotalHours": None,
                "status": status,
            }
            if Existing_Entry :
                Attendance_collection.update_one({"userdetails.id": payload["user_id"], "Date": date_today},
                {"$set":attendance_data },)
            else:
                Attendance_collection.insert_one(attendance_data)
            # Notify Admins
            try:
                admins = list(Admin_collection.find({}))
                for admin in admins:
                    notification = NotificationModel(
                        recipientEmail=admin.get("email"),
                        senderName=payload.get("email", "User"),
                        taskId="attendance",
                        taskTitle="Attendance Activity",
                        type="attendance",
                        message=f"Checked in at {checkin_time} (Status: {status})"
                    )
                    NotificationService.create_notification(notification)
            except Exception as e:
                print(f"Error notifying admins: {e}")

            return JSONResponse(
                status_code=200, content={"message": "Check-in successful"}
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def checkout(payload):
        try:
            now = datetime.now(IST)
            checkout_time = now.strftime("%H:%M:%S")
            date_today = now.strftime("%Y-%m-%d")
            Existing_Entry = Attendance_collection.find_one(
                {"userdetails.id": payload["user_id"], "Date": date_today,}  # Checks if checkIN exists}
            )
            if not Existing_Entry['checkIN']:
                return JSONResponse(
                    status_code=400, content={"error": "You have not checked in"}
                )
            if Existing_Entry["checkout"] is not None:
                return JSONResponse(
                    status_code=400, content={"error": "You have already checked out"}
                )

            checkin_time = datetime.strptime(Existing_Entry["checkIN"], "%H:%M:%S")
            checkout_times = datetime.strptime(checkout_time, "%H:%M:%S")
            time_difference = checkout_times - checkin_time
            total_hours = round(time_difference.total_seconds() / 3600, 2)

            Attendance_collection.update_one(
                {"userdetails.id": payload["user_id"], "Date": date_today},
                {"$set": {"checkout": checkout_time, "TotalHours": total_hours}},
            )
            # Notify Admins
            try:
                admins = list(Admin_collection.find({}))
                for admin in admins:
                    notification = NotificationModel(
                        recipientEmail=admin.get("email"),
                        senderName=payload.get("email", "User"),
                        taskId="attendance",
                        taskTitle="Attendance Activity",
                        type="attendance",
                        message=f"Checked out at {checkout_time} (Total hours: {total_hours})"
                    )
                    NotificationService.create_notification(notification)
            except Exception as e:
                print(f"Error notifying admins: {e}")

            return JSONResponse(
                status_code=200, content={"message": "Checkout successful"}
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_user_attendance(page, payload):
        try:
            skip = int(page) * 10
            AdminData = list(Admin_collection.find({"email": payload["email"]}))
            total_attendance = 0
            attendance_data = []
            query = {}
            if AdminData:
                query = {}
            else:
                query = {"userdetails.id": payload["user_id"]}

            total_attendance = Attendance_collection.count_documents(query)
            if skip > total_attendance:
                return JSONResponse(
                    status_code=404,
                    content={
                        "total_attendance": total_attendance,
                    },
                )

            attendance_data = list(
                Attendance_collection.find(query).skip(skip).limit(10).sort([("Date", -1), ("_id", -1)]).allow_disk_use(True)
            )
            if not attendance_data:
                return JSONResponse(
                    status_code=400, content={"error": "Data not found"}
                )
            for attendance in attendance_data:
                if "_id" in attendance:
                    attendance["id"] = str(attendance.pop("_id"))

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder({
                    "attendance": attendance_data,
                    "total_attendance": total_attendance,
                    "skip": skip,
                }),
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_user_attendance_by_search(payload, page, input, Date, startDate=None, endDate=None):
        try:
            page = int(page)
            skip = page * 10
            AdminData = list(Admin_collection.find({"email": payload["email"]}))
            total_attendance = 0
            query = {}
            if AdminData:
                query = {}
            else:
                query = {"userdetails.id": payload["user_id"]}
            if input:
                query["$or"] = [
                    {"status": {"$regex": input, "$options": "i"}},
                    {"Date": {"$regex": input, "$options": "i"}},
                    {"userdetails.email": {"$regex": input, "$options": "i"}},
                ]
            if Date:
                try:
                    query["Date"] = {"$regex": Date, "$options": "i"}
                except ValueError:
                    return JSONResponse(
                        status_code=400,
                        content={"error": "Invalid date format. Use YYYY-MM-DD."},
                    )
            
            if startDate and endDate:
                query["Date"] = {"$gte": startDate, "$lte": endDate}
            elif startDate:
                query["Date"] = {"$gte": startDate}
            elif endDate:
                query["Date"] = {"$lte": endDate}

            total_attendance = Attendance_collection.count_documents(query)
            if skip > total_attendance:
                return JSONResponse(
                    status_code=404,
                    content={
                        "total_attendance": total_attendance,
                    },
                )
            user_attendance = list(
                Attendance_collection.find(query).skip(skip).limit(10).sort([("Date", -1), ("_id", -1)]).allow_disk_use(True)
            )
            if not user_attendance:
                return JSONResponse(
                    status_code=400, content={"error": "Data not found"}
                )
            for attendance in user_attendance:
                if "_id" in attendance:
                    attendance["id"] = str(attendance.pop("_id"))
            return JSONResponse(
                status_code=200,
                content=jsonable_encoder({
                    "attendance": user_attendance,
                    "total_attendance": total_attendance,
                    "skip": skip,
                }),
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def admin_update_attendance(attendance_id: str, updates: dict, payload: dict):
        try:
            is_admin = Admin_collection.find_one({"email": payload.get("email")})
            if not is_admin:
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            if not updates:
                return JSONResponse(status_code=400, content={"error": "No fields provided to update"})

            existing = Attendance_collection.find_one({"_id": attendance_id})
            if not existing:
                return JSONResponse(status_code=404, content={"error": "Attendance record not found"})

            Attendance_collection.update_one({"_id": attendance_id}, {"$set": updates})
            return JSONResponse(status_code=200, content={"message": "Attendance updated successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def admin_delete_attendance(ids: list, payload: dict):
        try:
            is_admin = Admin_collection.find_one({"email": payload.get("email")})
            if not is_admin:
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            clean_ids = [str(i).strip() for i in ids if str(i).strip()]
            if not clean_ids:
                return JSONResponse(status_code=400, content={"error": "No attendance IDs provided"})

            result = Attendance_collection.delete_many({"_id": {"$in": clean_ids}})
            return JSONResponse(
                status_code=200,
                content={"message": f"Deleted {result.deleted_count} attendance record(s)", "deleted_count": result.deleted_count},
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})
