import os
import shutil
import tempfile
import zipfile
import time
import logging
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, Any, List, Optional
import json
from dotenv import load_dotenv
from database import db, COLLECTION_NAMES

load_dotenv()

logger = logging.getLogger("backup_service")
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

# Environment configurations
DATABASE_NAME = os.getenv("COUCHBASE_BUCKET", os.getenv("DATABASE_NAME", "BHMDayforce"))
BACKUP_DIR = os.getenv("BACKUP_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "..", "backups"))
BACKUP_RETENTION_DAYS = int(os.getenv("BACKUP_RETENTION_DAYS", "30"))

# In-memory record of the last backup run
last_backup_status: Dict[str, Any] = {
    "status": "idle",
    "last_run": None,
    "last_result": None,
    "error": None
}


def format_bytes(size: int) -> str:
    """Format bytes into human-readable string (KB, MB, GB)."""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size < 1024.0:
            return f"{size:.2f} {unit}"
        size /= 1024.0
    return f"{size:.2f} TB"


class BackupService:
    @staticmethod
    def get_backup_dir() -> Path:
        """Resolve and ensure the local backup directory exists."""
        backup_path = Path(BACKUP_DIR).resolve()
        backup_path.mkdir(parents=True, exist_ok=True)
        return backup_path

    @staticmethod
    def dump_via_couchbase(out_dir: Path) -> Dict[str, Any]:
        """Export each Couchbase collection into line-delimited JSON and metadata."""
        logger.info(f"Exporting Couchbase bucket '{DATABASE_NAME}'...")
        target_dir = out_dir / DATABASE_NAME
        target_dir.mkdir(parents=True, exist_ok=True)

        collections_count = 0
        total_documents = 0
        summary_info = {}

        for coll_name in COLLECTION_NAMES:
            coll = db[coll_name]
            coll_file = target_dir / f"{coll_name}.json"
            meta_file = target_dir / f"{coll_name}.metadata.json"

            doc_count = 0
            docs = list(coll.find({}))
            with open(coll_file, "w", encoding="utf-8") as f:
                for doc in docs:
                    f.write(json.dumps(doc, default=str) + "\n")
                    doc_count += 1

            with open(meta_file, "w", encoding="utf-8") as mf:
                json.dump(
                    {
                        "collection": coll_name,
                        "document_count": doc_count,
                        "exported_at": datetime.now(timezone.utc).isoformat(),
                    },
                    mf,
                    indent=2,
                )

            summary_info[coll_name] = doc_count
            total_documents += doc_count
            collections_count += 1
            logger.info(f"Exported collection '{coll_name}': {doc_count} documents")

        return {
            "method": "couchbase_json",
            "collections_count": collections_count,
            "total_documents": total_documents,
            "collection_breakdown": summary_info,
        }

    @classmethod
    def dump_database(cls, out_dir: Path) -> Dict[str, Any]:
        """Perform Couchbase database export."""
        return cls.dump_via_couchbase(out_dir)

    @classmethod
    def create_zip_archive(cls, source_dir: Path, output_zip_path: Path) -> int:
        """Compress directory into zip archive."""
        logger.info(f"Compressing dump into {output_zip_path}...")
        with zipfile.ZipFile(output_zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:
            for root, _, files in os.walk(source_dir):
                for file in files:
                    file_path = Path(root) / file
                    arcname = file_path.relative_to(source_dir)
                    zipf.write(file_path, arcname)

        size = output_zip_path.stat().st_size
        logger.info(f"Created archive {output_zip_path.name} ({format_bytes(size)})")
        return size

    @classmethod
    def apply_retention_policy(cls, retention_days: Optional[int] = None) -> Dict[str, Any]:
        """
        Delete local backups older than retention_days.
        Default is 30 days.
        """
        days = retention_days if retention_days is not None else BACKUP_RETENTION_DAYS
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        logger.info(f"Applying retention policy: purging backups older than {days} days (before {cutoff.isoformat()})")

        deleted_local = []
        backup_dir = cls.get_backup_dir()

        # 1. Local cleanup
        for file in backup_dir.glob("*.zip"):
            try:
                mtime = datetime.fromtimestamp(file.stat().st_mtime, tz=timezone.utc)
                if mtime < cutoff:
                    file.unlink()
                    deleted_local.append(file.name)
                    logger.info(f"Deleted old local backup: {file.name}")
            except Exception as e:
                logger.error(f"Error checking/deleting local backup {file.name}: {e}")

        return {
            "retention_days": days,
            "cutoff_timestamp": cutoff.isoformat(),
            "deleted_local": deleted_local
        }

    @classmethod
    def perform_database_backup(
        cls,
        prune_old: bool = True,
        retention_days: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        Main backup workflow:
        1. Dump database (mongodump or PyMongo fallback)
        2. Compress into timestamped zip archive
        3. Save locally in ./backups/
        4. Purge backups older than retention policy
        """
        start_time = time.time()
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        zip_filename = f"{DATABASE_NAME.lower()}_backup_{timestamp}.zip"
        backup_dir = cls.get_backup_dir()
        final_zip_path = backup_dir / zip_filename

        last_backup_status["status"] = "running"
        last_backup_status["last_run"] = datetime.now(timezone.utc).isoformat()
        last_backup_status["error"] = None

        logger.info(f"Starting database backup for '{DATABASE_NAME}'...")

        temp_dir = Path(tempfile.mkdtemp(prefix="dayforce_backup_"))
        try:
            # Step 1: Dump database
            dump_result = cls.dump_database(temp_dir)

            # Step 2 & 3: Compress to local backup dir
            archive_size = cls.create_zip_archive(temp_dir, final_zip_path)

            # Step 4: Prune old backups
            retention_result = None
            if prune_old:
                try:
                    retention_result = cls.apply_retention_policy(retention_days)
                except Exception as e:
                    logger.error(f"Error applying retention policy: {e}")

            duration = round(time.time() - start_time, 2)
            result = {
                "success": True,
                "database": DATABASE_NAME,
                "filename": zip_filename,
                "local_path": str(final_zip_path),
                "file_size_bytes": archive_size,
                "file_size_formatted": format_bytes(archive_size),
                "export_method": dump_result.get("method"),
                "collections_count": dump_result.get("collections_count"),
                "total_documents": dump_result.get("total_documents"),
                "collection_breakdown": dump_result.get("collection_breakdown"),
                "duration_seconds": duration,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "retention_cleanup": retention_result
            }

            last_backup_status["status"] = "success"
            last_backup_status["last_result"] = result
            logger.info(f"Backup completed successfully in {duration}s: {zip_filename}")
            return result

        except Exception as e:
            duration = round(time.time() - start_time, 2)
            last_backup_status["status"] = "failed"
            last_backup_status["error"] = str(e)
            logger.error(f"Database backup failed after {duration}s: {e}", exc_info=True)
            raise Exception(f"Backup failed: {str(e)}")

        finally:
            shutil.rmtree(temp_dir, ignore_errors=True)

    @classmethod
    def list_backups(cls) -> Dict[str, Any]:
        """List locally stored backups."""
        backup_dir = cls.get_backup_dir()

        local_files = []
        for f in sorted(backup_dir.glob("*.zip"), key=lambda x: x.stat().st_mtime, reverse=True):
            stat = f.stat()
            local_files.append({
                "filename": f.name,
                "path": str(f),
                "size_bytes": stat.st_size,
                "size_formatted": format_bytes(stat.st_size),
                "created_at": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat()
            })

        return {
            "database": DATABASE_NAME,
            "total_local_backups": len(local_files),
            "local_backups": local_files
        }

    @classmethod
    def get_status(cls) -> Dict[str, Any]:
        """Get summary status of backup service."""
        return {
            "database": DATABASE_NAME,
            "retention_days": BACKUP_RETENTION_DAYS,
            "backup_dir": str(cls.get_backup_dir()),
            "last_status": last_backup_status
        }


backupService = BackupService()
