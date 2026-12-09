from fastapi import APIRouter,Header
from models.task_models import TaskModel,UpdateTaskModel,SubmittedDetails,CommentsObj,UpdateSpentTimeModel,SubTaskModel
from services.task_service import taskService
from services.token_service import TokenService
from typing import Optional
router = APIRouter(prefix="/tasks", tags=["Tasks"])
    

@router.post("/add")
def add_task(task: TaskModel,authorization: Optional[str] = Header(None) ):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.create_task(task)

@router.patch("/{task_id}")
def update_task(task_id,task: UpdateTaskModel,authorization: Optional[str] = Header(None) ):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.update_task(task_id,task,payload)
@router.get("/dashboard")
def get_tasks_for_dashboard(authorization: Optional[str] = Header(None) ):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.get_tasks_data_for_dashboard(payload)
    
@router.get("/page/{page}")
def get_tasks_data_by_pagination(page, sortBy: Optional[str] = 'createdAt', sortDir: Optional[str] = 'desc', authorization: Optional[str] = Header(None) ):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.get_tasks_data_by_pagination(page, payload, sortBy, sortDir)
@router.get('/search/{page}')
def get_tasks_data_by_search_input (page, input:Optional[str] = None, status:Optional[str] = None, project:Optional[str] = None, assignedTo:Optional[str] = None, Date:Optional[str] = None, startDate:Optional[str] = None, endDate:Optional[str] = None, sortBy:Optional[str] = 'createdAt', sortDir:Optional[str] = 'desc', authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.get_task_by_search_input(page, payload, input, status, project, assignedTo, Date, startDate, endDate, sortBy, sortDir)

@router.get('/project')
def get_tasks_data_by_project (authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.get_tasks_data_by_project(payload)
@router.get('/export')
def export_tasks_excel(
    page: Optional[int] = None,
    input: Optional[str] = None,
    status: Optional[str] = None,
    project: Optional[str] = None,
    assignedTo: Optional[str] = None,
    startDate: Optional[str] = None,
    endDate: Optional[str] = None,
    sortBy: Optional[str] = 'createdAt',
    sortDir: Optional[str] = 'desc',
    authorization: Optional[str] = Header(None)
):
    payload = TokenService.is_authenticated(authorization)
    if payload:
        return taskService.export_tasks_to_excel(payload, page, input, status, project, assignedTo, startDate, endDate, sortBy, sortDir)

@router.get('/{task_id}')
def get_tasks_data_by_taskid (task_id,  authorization: Optional[str] = Header(None)):
    return taskService.get_task_by_id(task_id)
    
@router.delete('/{task_id}')
def delete_task (task_id,  authorization: Optional[str] = Header(None)):
    
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.delete_task(task_id, payload)
    
@router.patch('/{task_id}/submission')
def update_user_submittion (task_id, SubmittedDetails:SubmittedDetails,  authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.update_user_submittion(task_id,SubmittedDetails)
@router.patch('/{task_id}/comments')
def update_user_comments (task_id, comments:list[CommentsObj],  authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    
    if(payload):
        return taskService.update_user_comments(task_id,comments)
@router.patch('/{task_id}/status/{status}')
def update_user_comments (task_id,status: str,  authorization: Optional[str] = Header(None)):
    payload= TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.update_task_status(task_id,status)

@router.patch('/{task_id}/subtasks')
def update_task_subtasks(task_id, subTasks: list[SubTaskModel], authorization: Optional[str] = Header(None)):
    payload = TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.update_task_subtasks(task_id, subTasks)



@router.patch('/{task_id}/spent-time')
def update_task_spent_time(task_id, payload_data: UpdateSpentTimeModel, authorization: Optional[str] = Header(None)):
    payload = TokenService.is_authenticated(authorization)
    if(payload):
        return taskService.update_task_spent_time(task_id, payload_data, payload)
