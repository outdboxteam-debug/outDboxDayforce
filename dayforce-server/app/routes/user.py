from fastapi import APIRouter, Header, Body
from pydantic import BaseModel, EmailStr
from models.user_models import UserRegister, UserLogin ,UserUpdate, ResetPasswordRequest
from services.user_service import UserService
from services.token_service import TokenService
from typing import Optional
router = APIRouter(prefix="/users", tags=["Users"])


@router.post("/register")
def register_user(user: UserRegister):
    return UserService.create_user(user)

@router.post("/login")
def login_user(user: UserLogin):
    return UserService.login_user(user)

@router.patch("/")
def update_user( user: UserUpdate,authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return UserService.update_user(payload, user)


@router.get("/all",)
def get_users(authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return UserService.get_all_user()


# @router.delete("/{user_id}")
# async def delete_user(user_id: str):
#     return UserService.delete_user(user_id)

@router.get("/")
def get_user(authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return UserService.get_user(payload)


@router.patch('/changepassword')
def verify_email(user: UserLogin):
    return UserService.change_password(user)


@router.post("/forgot-password")
def forgot_password(email: EmailStr = Body(..., embed=True)):
    return UserService.forgot_password(str(email))


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest):
    return UserService.reset_password(payload)


class UserStatusUpdate(BaseModel):
    isDisabled: bool


class UserRoleUpdate(BaseModel):
    isAdmin: bool


@router.patch("/admin/{user_id}/status")
def admin_update_user_status(
    user_id: str,
    body: UserStatusUpdate,
    authorization: Optional[str] = Header(None),
):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return UserService.admin_update_user_status(user_id, body.isDisabled, payload)


@router.patch("/admin/{user_id}/role")
def admin_update_user_role(
    user_id: str,
    body: UserRoleUpdate,
    authorization: Optional[str] = Header(None),
):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return UserService.admin_update_user_role(user_id, body.isAdmin, payload)
