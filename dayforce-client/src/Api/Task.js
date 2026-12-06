import axios from "axios";
import { API_URL } from "./api";
import { getFile_by_id } from "./Files";
const TASK_API_URL = API_URL + "tasks/"
export const AddTask = async (task) => {

    try {

        const token = sessionStorage.getItem('token');
        axios.defaults.headers.common['Authorization'] = token
        let res = await axios.post(`${TASK_API_URL}add`, task)
        if (res.status == 201 || res.status == 200) {
            return {
                status: res.status,
                message: res.data.message
            }
        }

    } catch (error) {
        console.log(error)
    }

}

export const updateTask = async (id, task) => {

    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.patch(`${TASK_API_URL}${id}`, task)
    if (res.status == 201 || res.status == 200) {
        return {
            status: res.status,
            message: res.data.message
        }
    }

    return {
        status: res.status,
        message: res.data.message
    }




}

export const getTasks = async (page, sortBy = 'createdAt', sortDir = 'desc') => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.get(`${TASK_API_URL}page/${page}?sortBy=${sortBy}&sortDir=${sortDir}`)
    res = await res.data
    return res;
}


export const filtersedTasks = async (page, filters, sortBy = 'createdAt', sortDir = 'desc') => {
    const token = sessionStorage.getItem('token');
    
    axios.defaults.headers.common['Authorization'] = token

    const normalizedFilters = {
        search: filters?.search ?? "",
        status: filters?.status ?? "",
        project: filters?.project ?? "",
        assignedTo: filters?.assignedTo && filters.assignedTo !== "undefined" ? filters.assignedTo : "",
        startDate: filters?.startDate ?? "",
        endDate: filters?.endDate ?? "",
    }

    let res = await axios.get(`${TASK_API_URL}search/${page}?input=${encodeURIComponent(normalizedFilters.search)}&status=${encodeURIComponent(normalizedFilters.status)}&project=${encodeURIComponent(normalizedFilters.project)}&assignedTo=${encodeURIComponent(normalizedFilters.assignedTo)}&startDate=${encodeURIComponent(normalizedFilters.startDate)}&endDate=${encodeURIComponent(normalizedFilters.endDate)}&sortBy=${sortBy}&sortDir=${sortDir}`)
    return res.data
    
}

export const TasksData = async () => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.get(`${TASK_API_URL}dashboard`)
    res = await res.data
    window.localStorage.setItem("distinct_projects", JSON.stringify(res.distinct_projects))
    return res;
}

export const GetTaskByProjects = async () => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.get(`${TASK_API_URL}project`)
    res = await res.data
    return res;
}


export const getTasksByFilterProjects = async () => {
    let res = await axios.get(TASK_API_URL)
    res = await res.data;
    const distinctProjects = [...new Set(res.map((task) => task.project))];

    const filterdProjects = distinctProjects.map(project => {
        const tasksForProject = res.filter(task => task.project === project);
        return {
            ProjectName: project,
            tasks: tasksForProject
        }
    });
    return {
        data: filterdProjects,
        total: filterdProjects.length,
        Completed: res.filter((task) => task.status === "Completed").length,
        In_Progress: res.filter((task) => task.status === "In Progress").length,
    };
}

export const getTasksBytaskId = async (id) => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.get(`${TASK_API_URL}${id}`)
    res = await res.data
    return res;
}

export const getTaskFilesByFileId = async (id) => {
    const files = await getFile_by_id(id)
    return files?.[0]
}

export const DeleteTaskById = async (id) => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.delete(`${TASK_API_URL}${id}`)
    res = await res.data
    return res;
}

export const UserTaskSubmission = async (taskname,task_id,submitData)=>{
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.patch(`${TASK_API_URL}${task_id}/submission`,submitData)
    if (res.status == 200 || res.status == 201) {
        return {
            status: res.status,
            message: "Task submitted successfully",
            Date: res.data?.Date
        }
    }
    return res;
}

export const UserTaskSubmission_comments = async (task_id,comments)=>{
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.patch(`${TASK_API_URL}${task_id}/comments`,comments)
    res = await res.data
    return res;
}
export const UpdateTaskStatus = async (task_id,status)=>{
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.patch(`${TASK_API_URL}${task_id}/status/${status}`)
    res = await res.data
    return res;
}

export const UpdateTaskSpentTime = async (task_id, spentTimeData) => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    const res = await axios.patch(`${TASK_API_URL}${task_id}/spent-time`, spentTimeData)
    return res.data
}

export const ExportTasksExcel = async (params = {}) => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    
    // Construct query parameters
    const queryParams = new URLSearchParams();
    if (params.page !== undefined) queryParams.append('page', params.page);
    if (params.search) queryParams.append('input', params.search);
    if (params.status) queryParams.append('status', params.status);
    if (params.project) queryParams.append('project', params.project);
    if (params.assignedTo) queryParams.append('assignedTo', params.assignedTo);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortDir) queryParams.append('sortDir', params.sortDir);

    const queryString = queryParams.toString();
    const url = `${TASK_API_URL}export${queryString ? `?${queryString}` : ''}`;

    const res = await axios.get(url, {
        responseType: 'blob'
    })
    return res;
}

export const UpdateTaskSubTasks = async (task_id, subTasks) => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token;
    const res = await axios.patch(`${TASK_API_URL}${task_id}/subtasks`, subTasks);
    return res.data;
}
