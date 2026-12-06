from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class LeaveRequestModel(BaseModel):
    employeeName: str
    email: str
    type: str  # Medical, Sick, Paid, Unpaid
    startDate: str  # YYYY-MM-DD
    endDate: str    # YYYY-MM-DD
    isHalfDay: bool = False
    days: float   
    halfDaySession: Optional[str] = "Morning"  # 'Morning' or 'Afternoon'
    reason: str
    status: str = "Pending"
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class UpdateLeaveStatusModel(BaseModel):
    status: str # Approved, Rejected

class LeaveStatsResponse(BaseModel):
    isAdmin: bool
    # Admin fields
    todayLeaveRequests: Optional[int] = 0
    pendingRequests: Optional[int] = 0
    approveRequests: Optional[int] = 0
    TotalLeavesRequests: Optional[int] = 0
    # Employee fields
    leaveTaken: Optional[float] = 0
    paidLeaveTaken: Optional[float] = 0
    remainingLeave: Optional[float] = 0
    totalLeave: Optional[float] = 0

class LeaveTrend(BaseModel):
    name: str # Month Name
    leaves: int

class LeaveComposition(BaseModel):
    name: str # Leave Type
    value: int
    color: str

class LeaveAnalyticsResponse(BaseModel):
    leaveTrends: List[LeaveTrend]
    leaveComposition: List[LeaveComposition]
