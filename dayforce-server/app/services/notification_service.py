from database import notification_collection
from models.notification_models import NotificationModel
from bson import ObjectId
from datetime import datetime, timezone
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder

class NotificationService:
    @staticmethod
    def create_notification(notification: NotificationModel):
        try:
            data = notification.model_dump()
            notification_collection.insert_one(data)
            return True
        except Exception as e:
            print(f"Error creating notification: {e}")
            return False

    @staticmethod
    def get_user_notifications(email: str):
        try:
            notifications = list(notification_collection.find({"recipientEmail": email}).sort("createdAt", -1).limit(20).allow_disk_use(True))
            for n in notifications:
                n["id"] = str(n.pop("_id"))
                # Ensure createdAt is timezone-aware (UTC) for correct JSON serialization with 'Z' suffix
                if "createdAt" in n and isinstance(n[ "createdAt" ], datetime) and n[ "createdAt" ].tzinfo is None:
                    n["createdAt"] = n["createdAt"].replace(tzinfo=timezone.utc)
            
            return JSONResponse(status_code=200, content=jsonable_encoder({"notifications": notifications}))
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def mark_as_read(notification_id: str):
        try:
            notification_collection.update_one(
                {"_id": ObjectId(notification_id)},
                {"$set": {"isRead": True}}
            )
            return JSONResponse(status_code=200, content={"message": "Marked as read"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def mark_all_as_read(email: str):
        try:
            notification_collection.update_many(
                {"recipientEmail": email, "isRead": False},
                {"$set": {"isRead": True}}
            )
            return JSONResponse(status_code=200, content={"message": "All marked as read"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})
