from fastapi import APIRouter,Header
from services.token_service import TokenService
from services.Attendance_services import AttendanceService
from typing import Optional
router = APIRouter(prefix="/Attendance", tags=["Attendance"])


@router.patch("/checkin")
def checkin(authorization: str = Header(...)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return AttendanceService.checkin(payload)
    
@router.patch("/checkout")
def checkout(authorization: str = Header(...)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return AttendanceService.checkout(payload)
    
@router.get("/{page}")
def get_user_attendance(page,authorization: str = Header(...)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return AttendanceService.get_user_attendance(page,payload)

@router.get("/search/{page}")
def get_user_attendance_by_search(page,input :Optional[str] = None ,Date:Optional[str] = None, startDate:Optional[str] = None, endDate:Optional[str] = None, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return  AttendanceService.get_user_attendance_by_search(payload, page,input,Date, startDate, endDate)
    
