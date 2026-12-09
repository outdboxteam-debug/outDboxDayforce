from fastapi import APIRouter, Header
from pydantic import BaseModel
from services.token_service import TokenService
from services.Attendance_services import AttendanceService
from typing import Any, Dict, List, Optional

router = APIRouter(prefix="/Attendance", tags=["Attendance"])


class AttendanceEditRequest(BaseModel):
    Date: Optional[str] = None
    checkinTime: Optional[Any] = None
    checkoutTime: Optional[Any] = None
    status: Optional[str] = None


class AttendanceBulkDeleteRequest(BaseModel):
    ids: List[str]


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


@router.patch("/{attendance_id}")
def update_attendance_admin(attendance_id: str, body: AttendanceEditRequest, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return AttendanceService.admin_update_attendance(attendance_id, body.model_dump(exclude_none=True), payload)


@router.delete("/{attendance_id}")
def delete_attendance_admin(attendance_id: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return AttendanceService.admin_delete_attendance([attendance_id], payload)


@router.post("/bulk-delete")
def bulk_delete_attendance_admin(body: AttendanceBulkDeleteRequest, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return AttendanceService.admin_delete_attendance(body.ids, payload)
    
