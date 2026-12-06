import sys
import os
from pathlib import Path

# Ensure the app directory is always in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import asyncio
from contextlib import suppress

from fastapi import FastAPI
from routes import user, task, Files, Attendance, holidaycalendar, leave, notification, backup
from fastapi.middleware.cors import CORSMiddleware
from database import ensure_indexes
from services.task_service import taskService
from services.scheduler import start_scheduler, shutdown_scheduler
app = FastAPI()

OVERDUE_TASK_INTERVAL_SECONDS = 300

app.include_router(user.router)
app.include_router(task.router)
app.include_router(Files.router)
app.include_router(Attendance.router)
app.include_router(holidaycalendar.router)
app.include_router(leave.router)
app.include_router(notification.router)
app.include_router(backup.router)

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
    app.state.overdue_task_worker = asyncio.create_task(run_overdue_task_worker())
    start_scheduler()

@app.on_event("shutdown")
async def shutdown_event():
    shutdown_scheduler()
    worker = getattr(app.state, "overdue_task_worker", None)
    if worker:
        worker.cancel()
        with suppress(asyncio.CancelledError):
            await worker


@app.get("/")
async def root():
    return {"message": "Welcome to task manager tool!"}
