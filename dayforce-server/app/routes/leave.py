from typing import Optional
from fastapi import APIRouter, Header, Depends, BackgroundTasks
from services.leave_service import LeaveService
from services.token_service import TokenService
from models.leave_models import LeaveRequestModel, UpdateLeaveStatusModel

router = APIRouter(prefix="/leave", tags=["Leave"])

@router.post("/request")
def submit_leave_request(leave_data: LeaveRequestModel, background_tasks: BackgroundTasks, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        # Optionally validate email matches token payload
        # if payload['email'] != leave_data.email:
        #     return JSONResponse(status_code=403, content={"error": "Unauthorized email"})
        return LeaveService.submit_leave_request(leave_data, background_tasks)

@router.get("/stats")
def get_leave_stats(role: str = 'Employee', targetEmail: Optional[str] = None, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        effective_role = 'Employee' if targetEmail else role
        user_email = targetEmail if targetEmail else payload.get('email')
        return LeaveService.get_leave_stats(effective_role, user_email=user_email)

@router.get("/analytics")
def get_leave_analytics(role: str = 'Employee', targetEmail: Optional[str] = None, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        effective_role = 'Employee' if targetEmail else role
        user_email = targetEmail if targetEmail else payload.get('email')
        return LeaveService.get_leave_analytics(effective_role, user_email=user_email)

@router.get("/requests")
def get_leave_requests(role: str = 'Admin', startDate: Optional[str] = None, endDate: Optional[str] = None, targetEmail: Optional[str] = None, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        effective_role = 'Employee' if targetEmail else role
        user_email = targetEmail if targetEmail else payload.get('email')
        return LeaveService.get_leave_requests(effective_role, user_email=user_email, startDate=startDate, endDate=endDate)

@router.put("/requests/{leave_id}")
def update_leave_status(leave_id: str, status_update: UpdateLeaveStatusModel, background_tasks: BackgroundTasks, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        # Add logic to check if user is admin if needed
        approver_email = payload.get('email', 'an Admin')
        return LeaveService.update_leave_status(leave_id, status_update.status, background_tasks, approver_email)
