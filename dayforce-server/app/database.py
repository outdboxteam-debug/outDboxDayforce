import os
import re
import uuid
import logging
from copy import deepcopy
from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Tuple, Union

from dotenv import load_dotenv
from couchbase.auth import PasswordAuthenticator
from couchbase.cluster import Cluster
from couchbase.options import ClusterOptions, QueryOptions
from couchbase.exceptions import (
    CollectionAlreadyExistsException,
    DocumentNotFoundException,
)

load_dotenv()

logger = logging.getLogger(__name__)

COUCHBASE_CONNECTION_STRING = os.getenv("COUCHBASE_CONNECTION_STRING")
COUCHBASE_USERNAME = os.getenv("COUCHBASE_USERNAME")
COUCHBASE_PASSWORD = os.getenv("COUCHBASE_PASSWORD")
COUCHBASE_BUCKET = os.getenv("COUCHBASE_BUCKET", os.getenv("DATABASE_NAME", "BHMDayforce"))
COUCHBASE_SCOPE = os.getenv("COUCHBASE_SCOPE", "_default")

COLLECTION_NAMES = [
    "users",
    "Admin",
    "tasksmanage",
    "files",
    "Attendance",
    "holidaysCanlender",
    "Leave",
    "notifications",
    "password_reset_email_logs",
    "projects",
    "teams",
]

# Fields that may be stored as an array of objects and queried via dot-notation (e.g. assignedTo.useremail)
ARRAY_DOT_FIELDS = {"assignedTo"}


def is_valid_id(value: Any) -> bool:
    """Return True if value is a non-empty string identifier."""
    return isinstance(value, str) and len(value.strip()) > 0


def _serialize_value(value: Any) -> Any:
    """Convert Python objects (datetime, date) into JSON-serializable values for Couchbase."""
    if isinstance(value, datetime):
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc).isoformat()
        return value.isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, dict):
        return {k: _serialize_value(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_serialize_value(v) for v in value]
    return value


def _quote_path(field_path: str, alias: Optional[str] = None) -> str:
    """Safely backtick-quote a dotted field path for Couchbase SQL++."""
    parts = [f"`{p}`" for p in field_path.split(".")]
    joined = ".".join(parts)
    if alias:
        return f"{alias}.{joined}"
    return joined


def _apply_projection(doc: Dict[str, Any], projection: Optional[Dict[str, int]]) -> Dict[str, Any]:
    """Apply MongoDB-style inclusion/exclusion projection to a document copy."""
    if not projection:
        return doc

    include_fields = {k for k, v in projection.items() if v}
    exclude_fields = {k for k, v in projection.items() if not v}

    if include_fields:
        out: Dict[str, Any] = {}
        if "_id" in doc and projection.get("_id", 1):
            out["_id"] = doc["_id"]
        for field in include_fields:
            if field in doc:
                out[field] = doc[field]
        return out

    out = deepcopy(doc)
    for field in exclude_fields:
        parts = field.split(".")
        if len(parts) == 1:
            out.pop(field, None)
        else:
            root = out.get(parts[0])
            if isinstance(root, dict):
                _delete_nested(root, parts[1:])
            elif isinstance(root, list):
                for item in root:
                    if isinstance(item, dict):
                        _delete_nested(item, parts[1:])
    return out


def _delete_nested(target: Dict[str, Any], parts: List[str]) -> None:
    if not parts:
        return
    if len(parts) == 1:
        target.pop(parts[0], None)
        return
    child = target.get(parts[0])
    if isinstance(child, dict):
        _delete_nested(child, parts[1:])
    elif isinstance(child, list):
        for item in child:
            if isinstance(item, dict):
                _delete_nested(item, parts[1:])


def _set_nested(target: Any, parts: List[str], value: Any) -> None:
    """Set a nested value supporting dict keys and numeric list indices (e.g. assignedTo.0.status)."""
    if not parts:
        return
    head = parts[0]
    if len(parts) == 1:
        if isinstance(target, list) and head.isdigit():
            idx = int(head)
            if 0 <= idx < len(target):
                target[idx] = value
        elif isinstance(target, dict):
            target[head] = value
        return

    if isinstance(target, list) and head.isdigit():
        idx = int(head)
        if 0 <= idx < len(target):
            _set_nested(target[idx], parts[1:], value)
    elif isinstance(target, dict):
        if head not in target or target[head] is None:
            target[head] = {}
        _set_nested(target[head], parts[1:], value)


def _inc_nested(target: Any, parts: List[str], delta: Union[int, float]) -> None:
    if not parts:
        return
    head = parts[0]
    if len(parts) == 1:
        if isinstance(target, dict):
            target[head] = (target.get(head) or 0) + delta
        return
    if isinstance(target, list) and head.isdigit():
        idx = int(head)
        if 0 <= idx < len(target):
            _inc_nested(target[idx], parts[1:], delta)
    elif isinstance(target, dict):
        if head not in target or not isinstance(target[head], (dict, list)):
            target[head] = {}
        _inc_nested(target[head], parts[1:], delta)


def _push_nested(target: Any, parts: List[str], value: Any) -> None:
    if not parts:
        return
    head = parts[0]
    if len(parts) == 1:
        if isinstance(target, dict):
            if not isinstance(target.get(head), list):
                target[head] = []
            if isinstance(value, dict) and "$each" in value:
                target[head].extend(value["$each"])
            else:
                target[head].append(value)
        return
    if isinstance(target, list) and head.isdigit():
        idx = int(head)
        if 0 <= idx < len(target):
            _push_nested(target[idx], parts[1:], value)
    elif isinstance(target, dict):
        if head not in target or target[head] is None:
            target[head] = {}
        _push_nested(target[head], parts[1:], value)


def _apply_update_ops(doc: Dict[str, Any], update: Dict[str, Any]) -> Dict[str, Any]:
    """Apply MongoDB update operators ($set, $unset, $inc, $push) to a document."""
    updated = deepcopy(doc)
    has_operators = any(k.startswith("$") for k in update.keys())
    if not has_operators:
        new_doc = _serialize_value(deepcopy(update))
        new_doc["_id"] = doc["_id"]
        return new_doc

    for op, fields in update.items():
        if op == "$set":
            for k, v in fields.items():
                _set_nested(updated, k.split("."), _serialize_value(v))
        elif op == "$unset":
            for k in fields.keys():
                _delete_nested(updated, k.split("."))
        elif op == "$inc":
            for k, v in fields.items():
                _inc_nested(updated, k.split("."), v)
        elif op == "$push":
            for k, v in fields.items():
                _push_nested(updated, k.split("."), _serialize_value(v))
    return updated


class _ParamCounter:
    def __init__(self) -> None:
        self.params: Dict[str, Any] = {}
        self._idx = 0

    def add(self, value: Any) -> str:
        self._idx += 1
        name = f"p{self._idx}"
        self.params[name] = _serialize_value(value)
        return f"${name}"


def _build_field_condition(
    field_expr: str, condition: Any, pc: _ParamCounter
) -> str:
    """Build a SQL++ predicate for a single field expression."""
    if not isinstance(condition, dict):
        if condition is None:
            return f"({field_expr} IS NULL OR {field_expr} IS MISSING)"
        p = pc.add(condition)
        return f"{field_expr} = {p}"

    clauses: List[str] = []
    regex_pattern = condition.get("$regex")
    regex_options = condition.get("$options", "")

    for op, val in condition.items():
        if op == "$options":
            continue
        if op == "$regex":
            pattern = str(val)
            if "i" in str(regex_options):
                pattern = f"(?i){pattern}"
            p = pc.add(pattern)
            clauses.append(f"REGEXP_CONTAINS(TOSTRING({field_expr}), {p})")
        elif op == "$eq":
            if val is None:
                clauses.append(f"({field_expr} IS NULL OR {field_expr} IS MISSING)")
            else:
                clauses.append(f"{field_expr} = {pc.add(val)}")
        elif op == "$ne":
            if val is None:
                clauses.append(f"({field_expr} IS NOT NULL AND {field_expr} IS VALUED)")
            else:
                clauses.append(f"({field_expr} IS MISSING OR {field_expr} != {pc.add(val)})")
        elif op == "$gt":
            clauses.append(f"{field_expr} > {pc.add(val)}")
        elif op == "$gte":
            clauses.append(f"{field_expr} >= {pc.add(val)}")
        elif op == "$lt":
            clauses.append(f"{field_expr} < {pc.add(val)}")
        elif op == "$lte":
            clauses.append(f"{field_expr} <= {pc.add(val)}")
        elif op == "$in":
            vals = list(val)
            if not vals:
                clauses.append("FALSE")
            else:
                non_null = [v for v in vals if v is not None]
                parts = []
                if non_null:
                    parts.append(f"{field_expr} IN {pc.add(non_null)}")
                if None in vals:
                    parts.append(f"({field_expr} IS NULL OR {field_expr} IS MISSING)")
                clauses.append("(" + " OR ".join(parts) + ")")
        elif op == "$nin":
            vals = list(val)
            non_null = [v for v in vals if v is not None]
            has_null = None in vals
            parts = []
            if non_null:
                parts.append(f"({field_expr} IS MISSING OR {field_expr} IS NULL OR NOT ({field_expr} IN {pc.add(non_null)}))")
            if has_null:
                parts.append(f"({field_expr} IS NOT NULL AND {field_expr} IS VALUED)")
            if parts:
                clauses.append("(" + " AND ".join(parts) + ")")
        elif op == "$elemMatch":
            if isinstance(val, dict):
                sub_cond = _build_field_condition("_el", val, pc)
                clauses.append(f"(ISARRAY({field_expr}) AND ANY _el IN {field_expr} SATISFIES {sub_cond} END)")
        elif op == "$exists":
            if val:
                clauses.append(f"{field_expr} IS VALUED")
            else:
                clauses.append(f"{field_expr} IS MISSING")
        elif op == "$type":
            if val == "string":
                clauses.append(f"ISSTRING({field_expr})")
            elif val in ("number", "int", "double"):
                clauses.append(f"ISNUMBER({field_expr})")
            elif val == "bool":
                clauses.append(f"ISBOOLEAN({field_expr})")
            elif val == "array":
                clauses.append(f"ISARRAY({field_expr})")
            elif val == "object":
                clauses.append(f"ISOBJECT({field_expr})")

    if not clauses:
        return "TRUE"
    return "(" + " AND ".join(clauses) + ")"


def build_where_clause(
    query: Optional[Dict[str, Any]], alias: str = "d"
) -> Tuple[str, Dict[str, Any]]:
    """Translate a MongoDB filter dict into a Couchbase SQL++ WHERE clause."""
    pc = _ParamCounter()
    if not query:
        return "TRUE", pc.params

    def _compile(node: Dict[str, Any]) -> str:
        if not node:
            return "TRUE"
        parts: List[str] = []
        for key, val in node.items():
            if key == "$and":
                sub = [_compile(item) for item in val if item]
                if sub:
                    parts.append("(" + " AND ".join(sub) + ")")
            elif key == "$or":
                sub = [_compile(item) for item in val if item]
                if sub:
                    parts.append("(" + " OR ".join(sub) + ")")
            else:
                segments = key.split(".")
                if len(segments) > 1 and segments[0] in ARRAY_DOT_FIELDS:
                    root_expr = _quote_path(segments[0], alias)
                    sub_path = ".".join(segments[1:])
                    item_expr = _quote_path(sub_path, "_item")
                    obj_expr = _quote_path(key, alias)
                    cond_array = _build_field_condition(item_expr, val, pc)
                    cond_obj = _build_field_condition(obj_expr, val, pc)
                    parts.append(
                        f"((ISARRAY({root_expr}) AND ANY _item IN {root_expr} SATISFIES {cond_array} END) OR {cond_obj})"
                    )
                else:
                    field_expr = _quote_path(key, alias)
                    parts.append(_build_field_condition(field_expr, val, pc))
        return "(" + " AND ".join(parts) + ")" if parts else "TRUE"

    sql_where = _compile(query)
    return sql_where, pc.params


class InsertOneResult:
    def __init__(self, inserted_id: str) -> None:
        self.inserted_id = inserted_id


class UpdateResult:
    def __init__(self, matched_count: int, modified_count: int) -> None:
        self.matched_count = matched_count
        self.modified_count = modified_count


class DeleteResult:
    def __init__(self, deleted_count: int) -> None:
        self.deleted_count = deleted_count


class CouchbaseCursor:
    """Chainable cursor mimicking PyMongo's find() cursor."""

    def __init__(
        self,
        collection: "CouchbaseCollection",
        query: Optional[Dict[str, Any]] = None,
        projection: Optional[Dict[str, int]] = None,
    ) -> None:
        self._collection = collection
        self._query = query or {}
        self._projection = projection
        self._sort: List[Tuple[str, int]] = []
        self._skip: int = 0
        self._limit: Optional[int] = None

    def sort(
        self,
        key_or_list: Union[str, Dict[str, int], List[Tuple[str, int]]],
        direction: int = 1,
    ) -> "CouchbaseCursor":
        if isinstance(key_or_list, str):
            self._sort = [(key_or_list, direction)]
        elif isinstance(key_or_list, dict):
            self._sort = list(key_or_list.items())
        else:
            self._sort = list(key_or_list)
        return self

    def skip(self, count: int) -> "CouchbaseCursor":
        self._skip = max(0, int(count))
        return self

    def limit(self, count: int) -> "CouchbaseCursor":
        self._limit = int(count)
        return self

    def allow_disk_use(self, _enabled: bool = True) -> "CouchbaseCursor":
        return self

    def max_time_ms(self, _ms: int) -> "CouchbaseCursor":
        return self

    def hint(self, _index: Any) -> "CouchbaseCursor":
        return self

    def batch_size(self, _size: int) -> "CouchbaseCursor":
        return self

    def _execute(self) -> List[Dict[str, Any]]:
        return self._collection._execute_find(
            query=self._query,
            projection=self._projection,
            sort_spec=self._sort,
            skip=self._skip,
            limit=self._limit,
        )

    def __iter__(self):
        return iter(self._execute())


class CouchbaseCollection:
    """PyMongo-compatible collection wrapper backed by Couchbase Capella."""

    def __init__(self, manager: "CouchbaseManager", name: str) -> None:
        self._manager = manager
        self.name = name
        self.database = manager

    @property
    def _keyspace(self) -> str:
        return f"`{self._manager.bucket_name}`.`{self._manager.scope_name}`.`{self.name}`"

    def _cb_collection(self):
        return self._manager.get_cb_collection(self.name)

    def _execute_query(self, sql: str, params: Optional[Dict[str, Any]] = None) -> List[Any]:
        cluster = self._manager.get_cluster()
        opts = QueryOptions(named_parameters=params or {})
        result = cluster.query(sql, opts)
        return list(result)

    def _execute_find(
        self,
        query: Optional[Dict[str, Any]] = None,
        projection: Optional[Dict[str, int]] = None,
        sort_spec: Optional[List[Tuple[str, int]]] = None,
        skip: int = 0,
        limit: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        where_sql, params = build_where_clause(query, alias="d")
        sql = f"SELECT d.* FROM {self._keyspace} AS d WHERE {where_sql}"

        if sort_spec:
            order_parts = []
            for field, direction in sort_spec:
                dir_sql = "DESC" if direction == -1 else "ASC"
                order_parts.append(f"{_quote_path(field, 'd')} {dir_sql}")
            sql += " ORDER BY " + ", ".join(order_parts)

        if limit is not None and limit > 0:
            sql += f" LIMIT {int(limit)}"
        if skip and skip > 0:
            sql += f" OFFSET {int(skip)}"

        rows = self._execute_query(sql, params)
        if projection:
            return [_apply_projection(row, projection) for row in rows]
        return rows

    def find_one(
        self,
        query: Optional[Dict[str, Any]] = None,
        projection: Optional[Dict[str, int]] = None,
    ) -> Optional[Dict[str, Any]]:
        if query and set(query.keys()) == {"_id"} and isinstance(query["_id"], str):
            try:
                res = self._cb_collection().get(query["_id"])
                doc = res.content_as[dict]
                if isinstance(doc, dict):
                    doc.setdefault("_id", query["_id"])
                    return _apply_projection(doc, projection)
            except DocumentNotFoundException:
                return None

        rows = self._execute_find(query=query, projection=projection, limit=1)
        return rows[0] if rows else None

    def find(
        self,
        query: Optional[Dict[str, Any]] = None,
        projection: Optional[Dict[str, int]] = None,
    ) -> CouchbaseCursor:
        return CouchbaseCursor(self, query=query, projection=projection)

    def insert_one(self, document: Dict[str, Any]) -> InsertOneResult:
        doc = _serialize_value(deepcopy(document))
        doc_id = str(doc.get("_id") or uuid.uuid4().hex[:24])
        doc["_id"] = doc_id
        self._cb_collection().upsert(doc_id, doc)
        return InsertOneResult(doc_id)

    def update_one(
        self,
        query: Dict[str, Any],
        update: Dict[str, Any],
    ) -> UpdateResult:
        existing = self.find_one(query)
        if not existing:
            return UpdateResult(matched_count=0, modified_count=0)

        doc_id = str(existing["_id"])
        updated = _apply_update_ops(existing, update)
        self._cb_collection().replace(doc_id, updated)
        return UpdateResult(matched_count=1, modified_count=1)

    def update_many(
        self,
        query: Dict[str, Any],
        update: Dict[str, Any],
    ) -> UpdateResult:
        docs = self._execute_find(query=query)
        modified = 0
        cb_coll = self._cb_collection()
        for doc in docs:
            doc_id = str(doc["_id"])
            updated = _apply_update_ops(doc, update)
            cb_coll.replace(doc_id, updated)
            modified += 1
        return UpdateResult(matched_count=len(docs), modified_count=modified)

    def delete_one(self, query: Dict[str, Any]) -> DeleteResult:
        existing = self.find_one(query)
        if not existing:
            return DeleteResult(deleted_count=0)
        doc_id = str(existing["_id"])
        try:
            self._cb_collection().remove(doc_id)
            return DeleteResult(deleted_count=1)
        except DocumentNotFoundException:
            return DeleteResult(deleted_count=0)

    def delete_many(self, query: Dict[str, Any]) -> DeleteResult:
        docs = self._execute_find(query=query, projection={"_id": 1})
        deleted = 0
        cb_coll = self._cb_collection()
        for doc in docs:
            try:
                cb_coll.remove(str(doc["_id"]))
                deleted += 1
            except DocumentNotFoundException:
                pass
        return DeleteResult(deleted_count=deleted)

    def count_documents(self, query: Optional[Dict[str, Any]] = None) -> int:
        where_sql, params = build_where_clause(query, alias="d")
        sql = f"SELECT COUNT(*) AS cnt FROM {self._keyspace} AS d WHERE {where_sql}"
        rows = self._execute_query(sql, params)
        return int(rows[0]["cnt"]) if rows else 0

    def distinct(self, field: str, query: Optional[Dict[str, Any]] = None) -> List[Any]:
        where_sql, params = build_where_clause(query, alias="d")
        segments = field.split(".")
        if len(segments) > 1 and segments[0] in ARRAY_DOT_FIELDS:
            docs = self._execute_find(query=query, projection={segments[0]: 1})
            seen = []
            for doc in docs:
                root = doc.get(segments[0])
                items = root if isinstance(root, list) else ([root] if isinstance(root, dict) else [])
                for item in items:
                    val = item
                    for seg in segments[1:]:
                        val = val.get(seg) if isinstance(val, dict) else None
                    if val is not None and val not in seen:
                        seen.append(val)
            return seen

        field_expr = _quote_path(field, "d")
        sql = f"SELECT DISTINCT RAW {field_expr} FROM {self._keyspace} AS d WHERE {where_sql} AND {field_expr} IS VALUED"
        return [val for val in self._execute_query(sql, params) if val is not None]

    def aggregate(self, pipeline: List[Dict[str, Any]], **_kwargs) -> List[Dict[str, Any]]:
        """Translate supported MongoDB aggregation pipelines ($match, $project, $group) to SQL++."""
        match_queries: List[Dict[str, Any]] = []
        projections: Dict[str, Any] = {}
        group_stage: Optional[Dict[str, Any]] = None

        for stage in pipeline:
            if "$match" in stage:
                if stage["$match"]:
                    match_queries.append(stage["$match"])
            elif "$project" in stage:
                projections.update(stage["$project"])
            elif "$group" in stage:
                group_stage = stage["$group"]

        combined_match = {"$and": match_queries} if len(match_queries) > 1 else (match_queries[0] if match_queries else {})
        where_sql, params = build_where_clause(combined_match, alias="d")

        if not group_stage:
            return self._execute_find(query=combined_match)

        def _resolve_expr(expr_name: str) -> str:
            if expr_name in projections:
                proj = projections[expr_name]
                if isinstance(proj, dict) and "$substr" in proj:
                    src_field, start_idx, length = proj["$substr"]
                    src_sql = _quote_path(src_field.lstrip("$"), "d")
                    return f"SUBSTR({src_sql}, {int(start_idx)}, {int(length)})"
            return _quote_path(expr_name.lstrip("$"), "d")

        group_id = group_stage.get("_id")
        select_parts: List[str] = []
        group_by_parts: List[str] = []
        compound_keys: Optional[Dict[str, str]] = None

        if group_id is None:
            select_parts.append("NULL AS `_id`")
        elif isinstance(group_id, str):
            expr_sql = _resolve_expr(group_id.lstrip("$"))
            select_parts.append(f"{expr_sql} AS `_id`")
            group_by_parts.append(expr_sql)
        elif isinstance(group_id, dict):
            compound_keys = {}
            for alias_key, ref in group_id.items():
                expr_sql = _resolve_expr(str(ref).lstrip("$"))
                alias_name = f"__gid_{alias_key}"
                select_parts.append(f"{expr_sql} AS `{alias_name}`")
                group_by_parts.append(expr_sql)
                compound_keys[alias_key] = alias_name

        for out_field, acc in group_stage.items():
            if out_field == "_id":
                continue
            if isinstance(acc, dict) and "$sum" in acc:
                sum_val = acc["$sum"]
                if sum_val == 1:
                    select_parts.append(f"COUNT(*) AS `{out_field}`")
                elif isinstance(sum_val, str) and sum_val.startswith("$"):
                    field_sql = _quote_path(sum_val.lstrip("$"), "d")
                    select_parts.append(f"COALESCE(SUM(TONUMBER({field_sql})), 0) AS `{out_field}`")

        sql = f"SELECT {', '.join(select_parts)} FROM {self._keyspace} AS d WHERE {where_sql}"
        if group_by_parts:
            sql += " GROUP BY " + ", ".join(group_by_parts)

        rows = self._execute_query(sql, params)
        if compound_keys is not None:
            formatted: List[Dict[str, Any]] = []
            for row in rows:
                id_obj = {k: row.pop(alias_name, None) for k, alias_name in compound_keys.items()}
                row["_id"] = id_obj
                formatted.append(row)
            return formatted
        return rows


class CouchbaseManager:
    """Manages Couchbase Capella connection, collections, and SQL++ indexes."""

    def __init__(self) -> None:
        self._cluster: Optional[Cluster] = None
        self.bucket_name = COUCHBASE_BUCKET
        self.scope_name = COUCHBASE_SCOPE

    def get_cluster(self) -> Cluster:
        if self._cluster is None:
            if not COUCHBASE_CONNECTION_STRING or not COUCHBASE_USERNAME or not COUCHBASE_PASSWORD:
                raise RuntimeError(
                    "Couchbase credentials missing. Set COUCHBASE_CONNECTION_STRING, "
                    "COUCHBASE_USERNAME, and COUCHBASE_PASSWORD in .env."
                )
            auth = PasswordAuthenticator(COUCHBASE_USERNAME, COUCHBASE_PASSWORD)
            opts = ClusterOptions(auth)
            opts.apply_profile("wan_development")
            self._cluster = Cluster(COUCHBASE_CONNECTION_STRING, opts)
            self._cluster.wait_until_ready(timedelta(seconds=10))
        return self._cluster

    def get_bucket(self):
        return self.get_cluster().bucket(self.bucket_name)

    def get_cb_collection(self, name: str):
        return self.get_bucket().scope(self.scope_name).collection(name)

    def __getitem__(self, name: str) -> CouchbaseCollection:
        return CouchbaseCollection(self, name)

    def list_collection_names(self) -> List[str]:
        return list(COLLECTION_NAMES)


db = CouchbaseManager()

user_collection = db["users"]
Admin_collection = db["Admin"]
task_collection = db["tasksmanage"]
files_collection = db["files"]
Attendance_collection = db["Attendance"]
Holidays_collection = db["holidaysCanlender"]
Leave_collection = db["Leave"]
notification_collection = db["notifications"]
projects_collection = db["projects"]
teams_collection = db["teams"]


def ensure_indexes() -> None:
    """Ensure Couchbase collections and SQL++ secondary indexes exist."""
    if not COUCHBASE_CONNECTION_STRING or not COUCHBASE_USERNAME or not COUCHBASE_PASSWORD:
        logger.warning("Couchbase environment variables not set; skipping ensure_indexes().")
        return

    try:
        cluster = db.get_cluster()
        bucket = db.get_bucket()
        coll_mgr = bucket.collections()

        for coll_name in COLLECTION_NAMES:
            try:
                coll_mgr.create_collection(db.scope_name, coll_name)
            except CollectionAlreadyExistsException:
                pass
            except Exception as exc:
                logger.warning(f"Could not ensure collection '{coll_name}': {exc}")

        index_statements = [
            f"CREATE PRIMARY INDEX IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`{c}`"
            for c in COLLECTION_NAMES
        ] + [
            f"CREATE INDEX idx_admin_email IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`Admin`(`email`)",
            f"CREATE INDEX idx_users_email IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`users`(`email`)",
            f"CREATE INDEX idx_tasks_due_status IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`tasksmanage`(`dueDate`, `status`)",
            f"CREATE INDEX idx_tasks_status IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`tasksmanage`(`status`)",
            f"CREATE INDEX idx_tasks_created_id IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`tasksmanage`(`CreatedBy`, `_id` DESC)",
            f"CREATE INDEX idx_tasks_assigned_arr IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`tasksmanage`(DISTINCT ARRAY item.`useremail` FOR item IN `assignedTo` END)",
            f"CREATE INDEX idx_tasks_project IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`tasksmanage`(`project`)",
            f"CREATE INDEX idx_tasks_created_at IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`tasksmanage`(`createdAt` DESC)",
            f"CREATE INDEX idx_files_uploaded_by IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`files`(`uploadedBy`, `_id` DESC)",
            f"CREATE INDEX idx_files_taskname IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`files`(`taskname`)",
            f"CREATE INDEX idx_files_uploaded_at IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`files`(`uploadedAt` DESC)",
            f"CREATE INDEX idx_attendance_user_date IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`Attendance`(`userdetails`.`id`, `Date` DESC)",
            f"CREATE INDEX idx_leave_email_created IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`Leave`(`email`, `createdAt` DESC)",
            f"CREATE INDEX idx_leave_status IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`Leave`(`status`)",
            f"CREATE INDEX idx_leave_start_date IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`Leave`(`startDate`)",
            f"CREATE INDEX idx_notif_email_created IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`notifications`(`recipientEmail`, `createdAt` DESC)",
            f"CREATE INDEX idx_notif_email_read IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`notifications`(`recipientEmail`, `isRead`)",
            f"CREATE INDEX idx_projects_name IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`projects`(`name`)",
            f"CREATE INDEX idx_teams_name IF NOT EXISTS ON `{db.bucket_name}`.`{db.scope_name}`.`teams`(`name`)",
        ]

        for stmt in index_statements:
            try:
                cluster.query(stmt).execute()
            except Exception as exc:
                logger.warning(f"Index creation note for '{stmt}': {exc}")
    except Exception as e:
        print(f"Error ensuring database indexes: {e}")
