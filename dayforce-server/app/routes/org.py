from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Header
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from database import Admin_collection, projects_collection, teams_collection
from services.token_service import TokenService

router = APIRouter(tags=["Organization"])


class ProjectCreateRequest(BaseModel):
    name: str
    description: Optional[str] = ""


class TeamCreateRequest(BaseModel):
    name: str
    description: Optional[str] = ""
    members: Optional[List[str]] = []


def _require_admin(payload: dict) -> bool:
    return bool(payload and Admin_collection.find_one({"email": payload.get("email")}))


@router.get("/projects")
def list_projects(authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if not payload:
        return JSONResponse(status_code=401, content={"error": "Unauthorized"})
    docs = list(projects_collection.find({}).sort("createdAt", -1))
    for doc in docs:
        if "_id" in doc:
            doc["id"] = str(doc.pop("_id"))
    return JSONResponse(status_code=200, content=jsonable_encoder({"projects": docs}))


@router.post("/projects")
def create_project(body: ProjectCreateRequest, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if not _require_admin(payload):
        return JSONResponse(status_code=403, content={"error": "Admin access required"})
    name = body.name.strip()
    if not name:
        return JSONResponse(status_code=400, content={"error": "Project name is required"})
    existing = projects_collection.find_one({"name": name})
    if existing:
        return JSONResponse(status_code=400, content={"error": "Project already exists"})
    doc = {
        "name": name,
        "description": (body.description or "").strip(),
        "createdBy": payload.get("email"),
        "createdAt": datetime.now(timezone.utc),
    }
    res = projects_collection.insert_one(doc)
    doc["id"] = res.inserted_id
    doc.pop("_id", None)
    return JSONResponse(status_code=201, content=jsonable_encoder({"message": "Project created", "project": doc}))


@router.delete("/projects/{project_id}")
def delete_project(project_id: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if not _require_admin(payload):
        return JSONResponse(status_code=403, content={"error": "Admin access required"})
    res = projects_collection.delete_one({"_id": project_id})
    if res.deleted_count == 0:
        return JSONResponse(status_code=404, content={"error": "Project not found"})
    return JSONResponse(status_code=200, content={"message": "Project deleted"})


@router.get("/teams")
def list_teams(authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if not payload:
        return JSONResponse(status_code=401, content={"error": "Unauthorized"})
    docs = list(teams_collection.find({}).sort("createdAt", -1))
    for doc in docs:
        if "_id" in doc:
            doc["id"] = str(doc.pop("_id"))
    return JSONResponse(status_code=200, content=jsonable_encoder({"teams": docs}))


@router.post("/teams")
def create_team(body: TeamCreateRequest, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if not _require_admin(payload):
        return JSONResponse(status_code=403, content={"error": "Admin access required"})
    name = body.name.strip()
    if not name:
        return JSONResponse(status_code=400, content={"error": "Team name is required"})
    existing = teams_collection.find_one({"name": name})
    if existing:
        return JSONResponse(status_code=400, content={"error": "Team already exists"})
    doc = {
        "name": name,
        "description": (body.description or "").strip(),
        "members": body.members or [],
        "createdBy": payload.get("email"),
        "createdAt": datetime.now(timezone.utc),
    }
    res = teams_collection.insert_one(doc)
    doc["id"] = res.inserted_id
    doc.pop("_id", None)
    return JSONResponse(status_code=201, content=jsonable_encoder({"message": "Team created", "team": doc}))


@router.patch("/teams/{team_id}")
def update_team(team_id: str, body: TeamCreateRequest, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if not _require_admin(payload):
        return JSONResponse(status_code=403, content={"error": "Admin access required"})
    name = body.name.strip()
    if not name:
        return JSONResponse(status_code=400, content={"error": "Team name is required"})
    res = teams_collection.update_one(
        {"_id": team_id},
        {"$set": {"name": name, "description": (body.description or "").strip(), "members": body.members or []}},
    )
    if res.matched_count == 0:
        return JSONResponse(status_code=404, content={"error": "Team not found"})
    return JSONResponse(status_code=200, content={"message": "Team updated"})


@router.delete("/teams/{team_id}")
def delete_team(team_id: str, authorization: str = Header(...)):
    payload = TokenService.is_authenticated(authorization)
    if not _require_admin(payload):
        return JSONResponse(status_code=403, content={"error": "Admin access required"})
    res = teams_collection.delete_one({"_id": team_id})
    if res.deleted_count == 0:
        return JSONResponse(status_code=404, content={"error": "Team not found"})
    return JSONResponse(status_code=200, content={"message": "Team deleted"})
