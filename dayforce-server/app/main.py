import sys
import os
import logging
from pathlib import Path

# Ensure the app directory is always in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import asyncio
from contextlib import suppress

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from routes import user, task, Files, Attendance, holidaycalendar, leave, notification, backup, org
from fastapi.middleware.cors import CORSMiddleware
from database import ensure_indexes
from services.task_service import taskService
from services.scheduler import start_scheduler, shutdown_scheduler
app = FastAPI()
CLIENT_DIST_DIR = Path(__file__).resolve().parents[2] / "dayforce-client" / "dist"
IS_VERCEL = os.getenv("VERCEL") == "1"
logger = logging.getLogger(__name__)

OVERDUE_TASK_INTERVAL_SECONDS = 300

for router in (
    user.router,
    task.router,
    Files.router,
    Attendance.router,
    holidaycalendar.router,
    leave.router,
    notification.router,
    backup.router,
    org.router,
):
    app.include_router(router, prefix="/api")

origins = [
    "http://localhost:5173",
    "https://splendorous-malabi-4d4bc7.netlify.app/",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # List of allowed origins
    allow_credentials=True,         # Allow cookies to be included
    allow_methods=["*"],            # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],            # Allow all headers
)

async def run_overdue_task_worker():
    while True:
        await asyncio.to_thread(taskService._bulk_update_overdue_tasks, None, True)
        await asyncio.sleep(OVERDUE_TASK_INTERVAL_SECONDS)

@app.on_event("startup")
async def startup_event():
    ensure_indexes()
    if IS_VERCEL:
        logger.info("Skipping in-process background jobs on Vercel; configure scheduled jobs separately.")
        return
    app.state.overdue_task_worker = asyncio.create_task(run_overdue_task_worker())
    start_scheduler()

@app.on_event("shutdown")
async def shutdown_event():
    if IS_VERCEL:
        return
    shutdown_scheduler()
    worker = getattr(app.state, "overdue_task_worker", None)
    if worker:
        worker.cancel()
        with suppress(asyncio.CancelledError):
            await worker


@app.get("/health")
async def health():
    return {"status": "ok"}


if not IS_VERCEL:
    @app.get("/", include_in_schema=False)
    @app.get("/{path:path}", include_in_schema=False)
    async def serve_client(path: str = ""):
        if path == "api" or path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")

        dist_dir = CLIENT_DIST_DIR.resolve()
        if not dist_dir.is_dir():
            raise HTTPException(status_code=503, detail="Client build is unavailable")

        requested_file = (dist_dir / path).resolve()
        try:
            requested_file.relative_to(dist_dir)
        except ValueError:
            raise HTTPException(status_code=404, detail="Not found")

        if requested_file.is_file():
            return FileResponse(requested_file)
        if Path(path).suffix:
            raise HTTPException(status_code=404, detail="Not found")

        index_file = dist_dir / "index.html"
        if not index_file.is_file():
            raise HTTPException(status_code=503, detail="Client entry point is unavailable")
        return FileResponse(index_file)
