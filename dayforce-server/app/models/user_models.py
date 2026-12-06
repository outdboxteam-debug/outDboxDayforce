from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
class UserLogin(BaseModel):
    email: EmailStr
    password: str
    
class UserRegister(BaseModel):
    userName: str
    email: EmailStr
    password: str
    isAdmin: Optional[bool] = False
    createdAt: datetime = datetime.utcnow()
    updatedAt: datetime = datetime.utcnow()

class UserUpdate(BaseModel):
    basicInfo: Optional[object] = None
    addressInfo: Optional[object] = None
    EmployeeInfo: Optional[object] = None


class ResetPasswordRequest(BaseModel):
    token: str
    password: str
    newPassword: str
