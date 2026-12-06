from fastapi import APIRouter, Header
from services.notification_service import NotificationService
from services.token_service import TokenService

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("/")
def get_notifications(authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return NotificationService.get_user_notifications(payload["email"])

@router.patch("/{notification_id}/read")
def mark_as_read(notification_id: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return NotificationService.mark_as_read(notification_id)

@router.patch("/read-all")
def mark_all_as_read(authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return NotificationService.mark_all_as_read(payload["email"])
