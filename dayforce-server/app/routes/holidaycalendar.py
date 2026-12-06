from fastapi import APIRouter, Header
from typing import Optional
from services.token_service import TokenService
from services.holidays_services import HolidaysService

router = APIRouter(prefix="/holidays", tags=["holidays"])


@router.get('/all')
def get_all_halidays( authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return HolidaysService.get_all_holiday_list()
