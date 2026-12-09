"""One-time backup and migration from MongoDB Atlas to Couchbase Capella."""

import json
import os
import sys
from datetime import date, datetime, timezone
from pathlib import Path

from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

# Ensure app/ is on sys.path
SERVER_DIR = Path(__file__).resolve().parents[1]
APP_DIR = SERVER_DIR / "app"
sys.path.insert(0, str(APP_DIR))

load_dotenv(SERVER_DIR / ".env")

from database import COLLECTION_NAMES, db, ensure_indexes  # noqa: E402


def _normalize_doc(value):
    """Convert MongoDB/BSON types (ObjectId, datetime, bytes) to Couchbase-safe JSON values."""
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, datetime):
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc).isoformat()
        return value.isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    if isinstance(value, dict):
        return {str(k): _normalize_doc(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_normalize_doc(v) for v in value]
    return value


def main():
    mongo_url = os.getenv("MONGODB_URL")
    mongo_db_name = os.getenv("DATABASE_NAME", "dayforce")
    if not mongo_url:
        raise RuntimeError("MONGODB_URL is not set in .env")

    print(f"Connecting to MongoDB database '{mongo_db_name}'...")
    mongo_client = MongoClient(mongo_url, serverSelectionTimeoutMS=15000)
    mongo_db = mongo_client[mongo_db_name]

    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    backup_dir = SERVER_DIR / "backups" / f"mongo_backup_{timestamp}"
    backup_dir.mkdir(parents=True, exist_ok=True)
    print(f"Saving local MongoDB JSON backup to: {backup_dir}")
    available_mongo_colls = set(mongo_db.list_collection_names())
    backed_up = {}

    for coll_name in COLLECTION_NAMES:
        if coll_name not in available_mongo_colls:
            print(f"  - {coll_name}: not present in MongoDB (skipping)")
            backed_up[coll_name] = 0
            continue

        mongo_coll = mongo_db[coll_name]
        backup_file = backup_dir / f"{coll_name}.json"

        count = 0
        with open(backup_file, "w", encoding="utf-8") as f:
            for raw_doc in mongo_coll.find({}):
                doc = _normalize_doc(raw_doc)
                doc_id = str(doc.get("_id", ""))
                if not doc_id:
                    continue
                f.write(json.dumps(doc, ensure_ascii=False) + "\n")
                count += 1

        backed_up[coll_name] = count
        print(f"  - {coll_name}: backed up {count} documents to {backup_file.name}")

    mongo_client.close()
    print("\nLocal MongoDB backup complete! Summary:", json.dumps(backed_up, indent=2))

    print("\nEnsuring Couchbase Capella collections and SQL++ indexes...")
    ensure_indexes()

    migrated = {}
    for coll_name, count in backed_up.items():
        if count == 0:
            migrated[coll_name] = 0
            continue
        cb_coll = db.get_cb_collection(coll_name)
        backup_file = backup_dir / f"{coll_name}.json"
        with open(backup_file, "r", encoding="utf-8") as f:
            for line in f:
                doc = json.loads(line)
                cb_coll.upsert(str(doc["_id"]), doc)
        migrated[coll_name] = count
        print(f"  - {coll_name}: migrated {count} documents to Couchbase")

    print("\nMigration complete! Summary:", json.dumps(migrated, indent=2))


if __name__ == "__main__":
    main()
