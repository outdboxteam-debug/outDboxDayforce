#!/usr/bin/env python3
"""
CLI runner for Dayforce database backup.
Usage:
    python -m scripts.run_backup
    python scripts/run_backup.py --list
    python scripts/run_backup.py --status
"""
import sys
import os
import argparse
from pathlib import Path

# Add project root and app directory to sys.path
BASE_DIR = Path(__file__).resolve().parent.parent
APP_DIR = BASE_DIR / "app"
sys.path.insert(0, str(APP_DIR))
sys.path.insert(0, str(BASE_DIR))

from services.backup_service import backupService


def main():
    parser = argparse.ArgumentParser(description="Dayforce MongoDB Backup Utility")
    parser.add_argument("--no-prune", action="store_true", help="Skip retention policy cleanup")
    parser.add_argument("--retention-days", type=int, default=None, help="Retention days threshold")
    parser.add_argument("--list", action="store_true", help="List local backups")
    parser.add_argument("--status", action="store_true", help="Show backup service status")
    parser.add_argument("--prune-only", action="store_true", help="Only run retention cleanup")

    args = parser.parse_args()

    if args.status:
        import json
        print(json.dumps(backupService.get_status(), indent=2))
        return

    if args.list:
        import json
        print(json.dumps(backupService.list_backups(), indent=2))
        return

    if args.prune_only:
        print(f"Applying retention policy (threshold: {args.retention_days or 30} days)...")
        result = backupService.apply_retention_policy(retention_days=args.retention_days)
        import json
        print(json.dumps(result, indent=2))
        return

    print("==================================================")
    print("      Dayforce MongoDB Automated Backup           ")
    print("==================================================")
    print(f"Target Database : {backupService.get_status().get('database')}")
    print(f"Prune Expired   : {not args.no_prune}")
    print("--------------------------------------------------")

    try:
        result = backupService.perform_database_backup(
            prune_old=not args.no_prune,
            retention_days=args.retention_days
        )
        print("\n✅ Backup Completed Successfully!")
        print(f"Archive File   : {result['filename']}")
        print(f"Local Path     : {result['local_path']}")
        print(f"Archive Size   : {result['file_size_formatted']} ({result['file_size_bytes']} bytes)")
        print(f"Export Method  : {result['export_method']}")
        print(f"Collections    : {result['collections_count']}")
        print(f"Total Docs     : {result['total_documents']}")
        print(f"Time Taken     : {result['duration_seconds']}s")
        print("==================================================")
    except Exception as e:
        print(f"\n❌ Backup Failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
