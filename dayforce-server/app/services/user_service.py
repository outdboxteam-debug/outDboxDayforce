from database import user_collection, Admin_collection
from models.user_models import UserLogin, UserRegister, UserUpdate, ResetPasswordRequest
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone
import os
from services.token_service import TokenService 
from services.Attendance_services import AttendanceService

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class UserService:

    @staticmethod
    def hash_password(password: str):

        return pwd_context.hash(password)

    @staticmethod
    def verify_password(plain_password, hashed_password):
        return pwd_context.verify(plain_password, hashed_password)

    @staticmethod
    def create_user(user: UserRegister):
        try:
            if user_collection.find_one({"email": user.email}):
                return JSONResponse(
                    status_code=400, content={"error": "User already exists"}
                )
            new_user = user.model_dump()
            is_email_exist_in_Admin= Admin_collection.find_one({"email": user.email})
            if is_email_exist_in_Admin: 
                new_user["isAdmin"] = True
            new_user["password"] = UserService.hash_password(user.password)
            result = user_collection.insert_one(new_user)
            new_user["id"] = str(result.inserted_id)
            new_user.pop("_id")
            return JSONResponse(
                status_code=201,
                content={
                    "message": "User Registered Successfully",
                    "user": new_user["id"],
                },
            )
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def login_user(user: UserLogin):
        try:
            userExist = user_collection.find_one({"email": user.email})
            if userExist == None:
                return JSONResponse(
                    status_code=400, content={"error": "User not found"}
                )
            if userExist.get("isDisabled"):
                return JSONResponse(
                    status_code=403, content={"error": "Your account has been disabled. Please contact an Admin."}
                )
            if not UserService.verify_password(user.password, userExist["password"]):
                return JSONResponse(
                    status_code=400, content={"error": "Invalid password"}
                )



            fiterValue = {
                "userName": userExist["userName"],
                "id": str(userExist["_id"]),
                "email": user.email,
                "isAdmin": userExist["isAdmin"],
            }
            if "basicInfo" in userExist and "profileImg" in userExist["basicInfo"]:
                fiterValue["ProfileImage"] = userExist["basicInfo"]["profileImg"]
            token = TokenService.create_token(fiterValue["email"], fiterValue["id"])
            checkAttendance =  AttendanceService.addTodayDate({"user_id": fiterValue["id"], "email": fiterValue["email"]})
            # print(checkAttendance)
            return JSONResponse(
                status_code=200,
                content=jsonable_encoder({
                    "message": "login successfully",
                    "user": fiterValue,
                    "token": str(token),
                }),
            )
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def update_user(payload, user: UserUpdate):
        try:
            userExist = user_collection.find_one({"_id": payload["user_id"]})
            if userExist == None:
                return JSONResponse(
                    status_code=400, content={"error": "User not found"}
                )
            if userExist.get("isDisabled"):
                return JSONResponse(
                    status_code=403, content={"error": "Your account has been disabled. Please contact an Admin."}
                )
            updated_user = user.model_dump()
            user_collection.update_one(
                {"_id": payload["user_id"]}, {"$set": updated_user}
            )
            return JSONResponse(
                status_code=200, content={"message": "User updated successfully"}
            )
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def get_all_user():
        try:
            users = list(user_collection.find({}))
            usersData=[]
            for user in users:
                user["id"] = str(user["_id"])
                # print(user)
                usersData.append({
                    "email":user["email"],
                    "userName":user.get("userName",""),
                    "isAdmin":bool(user.get("isAdmin", False)),
                    "isDisabled":bool(user.get("isDisabled", False)),
                    "id":user["id"]
                })
                del user["password"]
                del user["_id"]
            return JSONResponse(status_code=200, content={"users": usersData})
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def get_user(payload):
        try:
            user = user_collection.find_one({"_id": payload['user_id']})
            if user == None:
                return JSONResponse(
                    status_code=400, content={"error": "User not found"}
                )
            else:
                user["id"] = str(user["_id"])
                del user["_id"]
                del user["password"]
                return JSONResponse(status_code=200, content=jsonable_encoder({"user": user}))

        except Exception as e:
            return {"error": str(e)}

   
    @staticmethod
    def change_password(user:UserLogin):
        
        try:
            userExist = user_collection.find_one({"email": user.email})
            if userExist == None:
                return JSONResponse(
                    status_code=400, content={"error": "User not found"}
                )
            if userExist.get("isDisabled"):
                return JSONResponse(
                    status_code=403, content={"error": "Your account has been disabled. Please contact an Admin."}
                )
            user_collection.update_one(
                {"email": user.email}, {"$set": {"password": UserService.hash_password(user.password)}}
            )
            return JSONResponse(
                status_code=200,
                content={"message": "Password changed successfully"},
            )
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def forgot_password(email: str):
        try:
            userExist = user_collection.find_one({"email": email})
            if userExist is None:
                return JSONResponse(status_code=400, content={"error": "User not found"})

            # Per-email daily limit (max 3 reset emails/day, UTC).
            email_logs_collection = user_collection.database["password_reset_email_logs"]
            now_utc = datetime.now(timezone.utc)
            day_start = now_utc.replace(hour=0, minute=0, second=0, microsecond=0)
            day_end = day_start + timedelta(days=1)

            sent_count_today = email_logs_collection.count_documents(
                {
                    "email": email,
                    "type": "forgot_password",
                    "createdAt": {"$gte": day_start, "$lt": day_end},
                }
            )

            if sent_count_today >= 3:
                return JSONResponse(
                    status_code=429,
                    content={
                        "error": "Daily limit reached. You can request forgot password email only 3 times per day."
                    },
                )

            frontend_reset_url = os.getenv("FRONTEND_RESET_URL", "http://localhost:5173/reset-password")

            reset_token = TokenService.create_token(email, str(userExist["_id"]))
            reset_link = f"{frontend_reset_url}?token={reset_token}"
            
            # Send email through the configured SMTP utility.
            from utils.email_utils import send_forgot_password_email
            
            try:
                username = userExist.get("userName", "User")
                send_forgot_password_email(email, username, reset_link)
            except Exception as e:
                return JSONResponse(
                    status_code=500,
                    content={"error": "Failed to send reset email", "details": str(e)},
                )

            email_logs_collection.insert_one(
                {
                    "email": email,
                    "type": "forgot_password",
                    "createdAt": now_utc,
                }
            )

            remaining = 2 - sent_count_today
            return JSONResponse(
                status_code=200,
                content={
                    "message": "Forgot password email sent successfully",
                    "remaining_today": max(remaining, 0),
                },
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def admin_update_user_status(user_id: str, is_disabled: bool, payload: dict):
        try:
            if not Admin_collection.find_one({"email": payload.get("email")}):
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            if str(payload.get("user_id")) == str(user_id) and is_disabled:
                return JSONResponse(status_code=400, content={"error": "You cannot disable your own account"})

            target = user_collection.find_one({"_id": user_id})
            if not target:
                return JSONResponse(status_code=404, content={"error": "User not found"})

            user_collection.update_one({"_id": user_id}, {"$set": {"isDisabled": bool(is_disabled)}})
            state_label = "disabled" if is_disabled else "enabled"
            return JSONResponse(status_code=200, content={"message": f"User {state_label} successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def admin_update_user_role(user_id: str, is_admin: bool, payload: dict):
        try:
            if not Admin_collection.find_one({"email": payload.get("email")}):
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            if str(payload.get("user_id")) == str(user_id) and not is_admin:
                return JSONResponse(status_code=400, content={"error": "You cannot remove your own Admin access"})

            target = user_collection.find_one({"_id": user_id})
            if not target:
                return JSONResponse(status_code=404, content={"error": "User not found"})

            user_collection.update_one({"_id": user_id}, {"$set": {"isAdmin": bool(is_admin)}})
            target_email = target.get("email")
            if target_email:
                if is_admin:
                    if not Admin_collection.find_one({"email": target_email}):
                        Admin_collection.insert_one({"email": target_email})
                else:
                    Admin_collection.delete_one({"email": target_email})

            role_label = "promoted to Admin" if is_admin else "changed to Employee"
            return JSONResponse(status_code=200, content={"message": f"User {role_label} successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def reset_password(payload: ResetPasswordRequest):
        try:
            if payload.password != payload.newPassword:
                return JSONResponse(
                    status_code=400,
                    content={"error": "password and newPassword must be the same"},
                )

            try:
                token_payload = TokenService.verify_token(payload.token)
            except Exception:
                return JSONResponse(status_code=400, content={"error": "Invalid or expired token"})

            user_id = token_payload.get("user_id")
            email = token_payload.get("email")
            if not user_id or not email:
                return JSONResponse(status_code=400, content={"error": "Invalid token payload"})

            userExist = user_collection.find_one({"_id": user_id, "email": email})
            if userExist is None:
                return JSONResponse(status_code=404, content={"error": "User not found"})

            user_collection.update_one(
                {"_id": user_id},
                {"$set": {"password": UserService.hash_password(payload.newPassword)}},
            )
            return JSONResponse(
                status_code=200,
                content={"message": "Password reset successfully"},
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def admin_update_user_status(user_id: str, is_disabled: bool, payload: dict):
        try:
            if not Admin_collection.find_one({"email": payload.get("email")}):
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            if str(payload.get("user_id")) == str(user_id) and is_disabled:
                return JSONResponse(status_code=400, content={"error": "You cannot disable your own account"})

            target = user_collection.find_one({"_id": user_id})
            if not target:
                return JSONResponse(status_code=404, content={"error": "User not found"})

            user_collection.update_one({"_id": user_id}, {"$set": {"isDisabled": bool(is_disabled)}})
            state_label = "disabled" if is_disabled else "enabled"
            return JSONResponse(status_code=200, content={"message": f"User {state_label} successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def admin_update_user_role(user_id: str, is_admin: bool, payload: dict):
        try:
            if not Admin_collection.find_one({"email": payload.get("email")}):
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            if str(payload.get("user_id")) == str(user_id) and not is_admin:
                return JSONResponse(status_code=400, content={"error": "You cannot remove your own Admin access"})

            target = user_collection.find_one({"_id": user_id})
            if not target:
                return JSONResponse(status_code=404, content={"error": "User not found"})

            user_collection.update_one({"_id": user_id}, {"$set": {"isAdmin": bool(is_admin)}})
            target_email = target.get("email")
            if target_email:
                if is_admin:
                    if not Admin_collection.find_one({"email": target_email}):
                        Admin_collection.insert_one({"email": target_email})
                else:
                    Admin_collection.delete_one({"email": target_email})

            role_label = "promoted to Admin" if is_admin else "changed to Employee"
            return JSONResponse(status_code=200, content={"message": f"User {role_label} successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})
    # @staticmethod
    # def delete_user(user_id: str):
    #     try:
    #         result = user_collection.delete_one({"_id": ObjectId(user_id)})
    #         if result.deleted_count:
    #             return {"message": "User deleted successfully"}
    #         return {"error": "User not found"}
    #     except Exception as e:
    #         return {"error": str(e)}
