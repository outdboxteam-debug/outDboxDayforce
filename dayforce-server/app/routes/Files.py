from fastapi import APIRouter, UploadFile, Header
from services.files_services import fileService
from services.token_service import TokenService
from typing import Optional
router = APIRouter(prefix="/files", tags=["files"])


@router.post("/upload/{fileId}/{taskname}")
def upload_file(
    fileId, taskname, files: list[UploadFile], authorization: str = Header(...)
):

    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.upload_files(files, fileId, taskname, payload)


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
def get_files_search_by_user(page, input: Optional[str] = None, Date: Optional[str] = None, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.get_files_search_by_user(payload, page, input, Date)


@router.get("/{fileId}")
def get_file_by_id(fileId: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return fileService.get_file_by_id(fileId)

