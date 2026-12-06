from pydantic import BaseModel, Field
from typing import List, Optional, Union
from datetime import datetime, timezone

class CommentsObj(BaseModel):
    comment:str
    isAdmin:bool
    name:str
    
class SubmittedDetails(BaseModel):
    comments: List[dict] = []
    submittedDate: str = ""
    description: str = ""
    files: List[str] = []
    fileId: Optional[str] = ""
    spentTime: Optional[float] = 0.0
    status: Optional[str] = ""
    aiEffort: Optional[str] = "-"
    noAiReason: Optional[str] = "-"
    otherReason: Optional[str] = ""
    actualStart: Optional[str] = ""
    actualEnd: Optional[str] = ""
    

class AssignedUser(BaseModel):
    userName: str
    useremail: str
    submittedDetails: Optional[SubmittedDetails] = SubmittedDetails() 

class SubTaskModel(BaseModel):
    title: str
    status: str = "Todo"
    description: Optional[str] = ""
    timeTaken: Optional[float] = 0.0

class TaskModel(BaseModel):
    title: str
    project: str
    description: Optional[str] = ""
    CreatedBy: str
    priority: str
    dueDate: str
    team: str
    status: str # Todo, In Progress, Completed, Over Due, Closed
    assignedTo: List[AssignedUser]
    files: List[str]
    fileId:Optional[str] =""
    plannedStartDate: Optional[str] = ""
    plannedEndDate: Optional[str] = ""
    actualStartDate: Optional[str] = ""
    actualEndDate: Optional[str] = ""
    workEstimate: Optional[float] = 0.0
    spentTime: Optional[float] = 0.0
    remainingWork: Optional[float] = 0.0
    spentTimeHistory: List[dict] = []
    aiEffort: Optional[str] = ""
    noAiReason: Optional[str] = ""
    otherReason: Optional[str] = ""
    subTasks: List[SubTaskModel] = []
    estimateTime: Optional[str] = ""
    tags: List[str] = []
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UpdateTaskModel(BaseModel):
    title: str
    project: str
    description: Optional[str] = ""
    CreatedBy: str
    priority: str
    dueDate: str
    team: str
    status: str # Todo, In Progress, Completed, Over Due, Closed
    assignedTo: List[AssignedUser]
    files: List[str]
    fileId:Optional[str] =""
    plannedStartDate: Optional[str] = ""
    plannedEndDate: Optional[str] = ""
    actualStartDate: Optional[str] = ""
    actualEndDate: Optional[str] = ""
    workEstimate: Optional[float] = 0.0
    spentTime: Optional[float] = 0.0
    remainingWork: Optional[float] = 0.0
    spentTimeHistory: List[dict] = []
    aiEffort: Optional[str] = ""
    noAiReason: Optional[str] = ""
    otherReason: Optional[str] = ""
    subTasks: List[SubTaskModel] = []
    estimateTime: Optional[str] = ""
    tags: List[str] = []
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UpdateSpentTimeModel(BaseModel):
    spentTime: float
    date: Optional[str] = ""
    comment: Optional[str] = ""
