import os
import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
import pytz
from services.backup_service import backupService

logger = logging.getLogger("backup_scheduler")
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

scheduler = AsyncIOScheduler()

# Configuration from environment or defaults
DAY_OF_WEEK = os.getenv("BACKUP_CRON_DAY_OF_WEEK", "mon")
HOUR = int(os.getenv("BACKUP_CRON_HOUR", "0"))
MINUTE = int(os.getenv("BACKUP_CRON_MINUTE", "0"))
TIMEZONE_STR = os.getenv("BACKUP_TIMEZONE", "Asia/Kolkata")

try:
    SCHEDULER_TZ = pytz.timezone(TIMEZONE_STR)
except Exception:
    SCHEDULER_TZ = pytz.utc


def scheduled_weekly_backup():
    """Wrapper function executed by the APScheduler weekly cron job."""
    logger.info("Starting scheduled weekly database backup...")
    try:
        result = backupService.perform_database_backup(prune_old=True)
        logger.info(f"Weekly scheduled backup completed successfully: {result.get('filename')}")
    except Exception as e:
        logger.error(f"Weekly scheduled backup failed: {e}", exc_info=True)


def setup_backup_scheduler():
    """Register the weekly backup job on the scheduler."""
    trigger = CronTrigger(
        day_of_week=DAY_OF_WEEK,
        hour=HOUR,
        minute=MINUTE,
        timezone=SCHEDULER_TZ
    )
    
    # Avoid duplicate jobs if reloaded
    existing = scheduler.get_job("weekly_database_backup")
    if existing:
        scheduler.remove_job("weekly_database_backup")

    scheduler.add_job(
        func=scheduled_weekly_backup,
        trigger=trigger,
        id="weekly_database_backup",
        name="Weekly database backup",
        replace_existing=True,
        misfire_grace_time=3600
    )
    logger.info(f"Scheduled 'weekly_database_backup' job: every '{DAY_OF_WEEK}' at {HOUR:02d}:{MINUTE:02d} ({TIMEZONE_STR})")


def start_scheduler():
    """Start the APScheduler instance."""
    setup_backup_scheduler()
    if not scheduler.running:
        scheduler.start()
        logger.info("APScheduler started successfully.")


def shutdown_scheduler():
    """Shutdown the APScheduler instance gracefully."""
    if scheduler.running:
        try:
            scheduler.shutdown(wait=False)
            logger.info("APScheduler shut down successfully.")
        except Exception as e:
            logger.warning(f"Error while shutting down APScheduler: {e}")


def get_scheduler_status():
    """Return status and job details of the scheduler."""
    jobs_info = []
    for job in scheduler.get_jobs():
        next_run = job.next_run_time.isoformat() if job.next_run_time else None
        jobs_info.append({
            "id": job.id,
            "name": job.name,
            "next_run_time": next_run,
            "trigger": str(job.trigger)
        })

    return {
        "running": scheduler.running,
        "timezone": str(SCHEDULER_TZ),
        "schedule": f"Every {DAY_OF_WEEK} at {HOUR:02d}:{MINUTE:02d} ({TIMEZONE_STR})",
        "jobs": jobs_info
    }
