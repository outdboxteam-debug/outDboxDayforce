import os
import logging
from typing import Optional
from fastapi import APIRouter, BackgroundTasks, Header, HTTPException, Query, Response
from fastapi.responses import FileResponse, RedirectResponse

from services.backup_service import backupService
from services.scheduler import get_scheduler_status
from services.token_service import TokenService
from database import Admin_collection

logger = logging.getLogger("backup_route")
router = APIRouter(tags=["Backup"])


def check_admin_access(authorization: Optional[str] = None):
    """
    If authorization header is provided, verify valid JWT and admin role.
    If no authorization header is provided, check if BACKUP_API_KEY is configured.
    """
    if authorization:
        payload = TokenService.is_authenticated(authorization)
        email = payload.get("email")
        if not email or not Admin_collection.find_one({"email": email}):
            raise HTTPException(status_code=403, detail="Admin privileges required for database backup operations")
        return payload
    return None


@router.post("/backup/trigger")
@router.post("/api/backup/trigger")
def trigger_backup(
    background_tasks: BackgroundTasks,
    prune_old: bool = Query(True, description="Prune backups older than retention policy"),
    run_in_background: bool = Query(False, description="Run backup asynchronously as background task"),
    authorization: Optional[str] = Header(None)
):
    """
    Manually trigger a database backup.
    Optionally runs in the background or waits for completion and returns summary.
    """
    check_admin_access(authorization)

    if run_in_background:
        background_tasks.add_task(
            backupService.perform_database_backup,
            prune_old=prune_old
        )
        return {
            "success": True,
            "message": "Database backup initiated in background.",
            "database": backupService.get_status().get("database")
        }

    try:
        result = backupService.perform_database_backup(prune_old=prune_old)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/backup/list")
@router.get("/api/backup/list")
def list_backups(authorization: Optional[str] = Header(None)):
    """List available local database backups."""
    check_admin_access(authorization)
    try:
        return backupService.list_backups()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/backup/status")
@router.get("/api/backup/status")
def backup_status(authorization: Optional[str] = Header(None)):
    """Get status of scheduler, current configuration, and latest backup run."""
    check_admin_access(authorization)
    try:
        service_status = backupService.get_status()
        sched_status = get_scheduler_status()
        return {
            "scheduler": sched_status,
            "service": service_status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/backup/download/{filename}")
@router.get("/api/backup/download/{filename}")
def download_backup(filename: str, authorization: Optional[str] = Header(None)):
    """Download a local backup zip archive directly."""
    check_admin_access(authorization)
    backup_dir = backupService.get_backup_dir()
    file_path = (backup_dir / filename).resolve()

    # Prevent directory traversal
    if not str(file_path).startswith(str(backup_dir.resolve())):
        raise HTTPException(status_code=400, detail="Invalid filename")

    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="Backup file not found locally")

    return FileResponse(
        path=str(file_path),
        filename=filename,
        media_type="application/zip"
    )


@router.post("/backup/prune")
@router.post("/api/backup/prune")
def prune_backups(
    retention_days: Optional[int] = Query(None, description="Custom retention threshold in days"),
    authorization: Optional[str] = Header(None)
):
    """Manually apply retention policy to delete expired backups."""
    check_admin_access(authorization)
    try:
        return backupService.apply_retention_policy(retention_days=retention_days)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
