from fastapi import APIRouter, Header, Query
from pydantic import BaseModel
from typing import Optional
from services.token_service import TokenService
from services.holidays_services import HolidaysService

router = APIRouter(prefix="/holidays", tags=["holidays"])


class HolidayItemRequest(BaseModel):
    name: str
    date: str
    type: str = "Mandatory"


class HolidayUpdateRequest(BaseModel):
    originalDate: str
    originalName: str
    name: str
    date: str
    type: str = "Mandatory"


@router.get('/all')
def get_all_halidays(authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return HolidaysService.get_all_holiday_list()


@router.post('/add')
def add_holiday(body: HolidayItemRequest, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return HolidaysService.add_holiday(body.model_dump(), payload)


@router.patch('/update')
def update_holiday(body: HolidayUpdateRequest, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return HolidaysService.update_holiday(body.model_dump(), payload)


@router.delete('/delete')
def delete_holiday(
    date: str = Query(...),
    name: str = Query(...),
    authorization: str = Header(...),
):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return HolidaysService.delete_holiday(date, name, payload)
