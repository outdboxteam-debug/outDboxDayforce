from fastapi import APIRouter, Header
from pydantic import BaseModel
from typing import List, Optional
from services.files_services import fileService
from services.token_service import TokenService

router = APIRouter(prefix="/files", tags=["files"])


class LinkUploadRequest(BaseModel):
    links: List[str]


@router.post("/upload/{fileId}/{taskname}")
def upload_file(fileId: str, taskname: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.upload_files_disabled()


@router.post("/links/{fileId}/{taskname}")
def save_file_links(
    fileId: str,
    taskname: str,
    body: LinkUploadRequest,
    authorization: str = Header(...),
):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.save_links(body.links, fileId, taskname, payload)


@router.get("/filename/{filename}")
def get_file_by_filename(filename: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.get_file(filename)


@router.get("/userfile/{page}")
def get_files_uploaded_by_user(page, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.get_files_uploaded_by_user(payload, page)


@router.get("/search/{page}")
def get_files_search_by_user(
    page,
    input: Optional[str] = None,
    Date: Optional[str] = None,
    authorization: str = Header(...),
):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.get_files_search_by_user(payload, page, input, Date)


@router.get("/{fileId}")
def get_file_by_id(fileId: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.get_file_by_id(fileId)
