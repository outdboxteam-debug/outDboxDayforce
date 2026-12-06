import React, { useEffect, useState, useMemo } from "react";
import styles from './Taskmanage.module.css'
import { getTasks, filtersedTasks } from "../../Api/Task";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { MonthDate } from "../../Api/api";
import PageNotFound from "../../Pages/NotFoundPage/PageNotFound";
import { RetangleSketon } from "../../Pages/LoadingPage/Skeleton/RetangleSketon";
import {
    FaTasks, FaClipboardList, FaSpinner, FaCheckCircle, FaExclamationTriangle,
    FaHome, FaChevronRight, FaPlus, FaFileExport,
    FaArrowUp,
    FaMinus
} from "react-icons/fa";
import TaskTable from "../Table/TaskTable";

const TaskDashboard = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const location = useLocation()
    
    // Parse filters from URL
    const filterFromUrl = useMemo(() => ({
        search: searchParams.get('search') || '',
        status: searchParams.get('status') || '',
        project: searchParams.get('project') || '',
        assignedTo: searchParams.get('assignedTo') || '',
        startDate: searchParams.get('startDate') || '',
        endDate: searchParams.get('endDate') || '',
        dateRangeType: searchParams.get('dateRangeType') || 'all'
    }), [searchParams]);

    const pageFromUrl = parseInt(searchParams.get('page') || '1', 10);

    const [getTasksData, setGetTasksData] = useState([])
    const [deleteTaskData, setDeleteTaskData] = useState(false)
    const [currentPage, setCurrentPage] = useState(pageFromUrl);
    const [catcheData, setCatcheData] = useState({})
    const [filterTasks, setFilterTasks] = useState(filterFromUrl)
    const Navigate = useNavigate()
    let [totalPages, setTotalPages] = useState()
    const [loading, setLoding] = useState(true)
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });

    const todoCount = getTasksData?.Todo ?? getTasksData?.Todo_task ?? 0
    const inProgressCount = getTasksData?.In_Progress ?? 0
    const completedCount = getTasksData?.Completed ?? 0
    const overdueCount = getTasksData?.Over_Due ?? 0
    const hasActiveFilters = Boolean(
        filterTasks.search || filterTasks.status || filterTasks.project || filterTasks.assignedTo || filterTasks.startDate || filterTasks.endDate
    )

    const normalizeStatusKey = (status = "") => status.trim().toLowerCase()

    const getCountBucketForStatus = (status = "") => {
        const normalizedStatus = normalizeStatusKey(status)
        if (normalizedStatus === "completed") return "Completed"
        if (normalizedStatus === "in progress") return "In_Progress"
        if (normalizedStatus === "over due") return "Over_Due"
        if (["todo", "to do", "to-do"].includes(normalizedStatus)) return "Todo"
        return null
    }

    const matchesCurrentFilters = (task, nextStatus) => {
        const normalizedStatus = nextStatus ?? task?.status ?? ""

        if (filterTasks.status && normalizeStatusKey(filterTasks.status) !== normalizeStatusKey(normalizedStatus)) {
            return false
        }

        if (filterTasks.project && (task?.project || "").toLowerCase() !== filterTasks.project.toLowerCase()) {
            return false
        }

        if (filterTasks.assignedTo) {
            const assigneeEmail = Array.isArray(task?.assignedTo)
                ? task.assignedTo[0]?.useremail
                : task?.assignedTo?.useremail

            if ((assigneeEmail || "").toLowerCase() !== filterTasks.assignedTo.toLowerCase()) {
                return false
            }
        }

        return true
    }

    const taskData = async ({ silent = false } = {}) => {
        try {
            if (!silent) {
                setLoding(true)
            }
            if (deleteTaskData && catcheData[currentPage]) {
                setGetTasksData(catcheData[currentPage])
                if (!silent) {
                    setLoding(false)
                }
                return
            }
            const res = await getTasks(currentPage - 1, sortConfig.key, sortConfig.direction)
            setCatcheData((prev) => ({ ...prev, [currentPage]: res }))
            setGetTasksData(res)
            const pages = Math.ceil(res?.Total_task / 25)
            setTotalPages(pages)
            if (!silent) {
                setLoding(false)
            }
        } catch (error) {
            console.log('error')
            if (!silent) {
                setLoding(false)
            }
            setGetTasksData((prev) => prev?.tasks ? prev : { tasks: [] })
        }
    }


    const handleSearch = async ({ silent = false } = {}) => {
        if (!silent) {
            setLoding(true)
        }
        try {
            let res = await filtersedTasks(currentPage - 1, filterTasks, sortConfig.key, sortConfig.direction)
            setGetTasksData(res)
            const pages = Math.ceil(res?.Total_task / 25)
            setTotalPages(pages)
            if (!silent) {
                setLoding(false)
            }

        } catch (error) {
            if (!silent) {
                setLoding(false)
            }
            setGetTasksData((prev) => prev?.tasks ? prev : { tasks: [] })

        }
    }

    const refreshTasks = async ({ silent = false } = {}) => {
        setCatcheData({})
        if (hasActiveFilters) {
            await handleSearch({ silent })
            return
        }
        await taskData({ silent })
    }

    const handleTaskStatusUpdated = (taskId, nextStatus) => {
        setGetTasksData((prev) => {
            if (!prev?.tasks) {
                return prev
            }

            const existingTask = prev.tasks.find((task) => task.id === taskId)
            if (!existingTask) {
                return prev
            }

            const previousStatus = existingTask.status
            const previousBucket = getCountBucketForStatus(previousStatus)
            const nextBucket = getCountBucketForStatus(nextStatus)
            const shouldRemainVisible = matchesCurrentFilters(existingTask, nextStatus)

            const updatedTasks = shouldRemainVisible
                ? prev.tasks.map((task) =>
                    task.id === taskId ? { ...task, status: nextStatus } : task
                )
                : prev.tasks.filter((task) => task.id !== taskId)

            const nextState = {
                ...prev,
                tasks: updatedTasks,
            }

            if (!shouldRemainVisible) {
                nextState.Total_task = Math.max(0, (prev.Total_task || 0) - 1)
            }

            if (previousBucket && previousBucket !== nextBucket) {
                nextState[previousBucket] = Math.max(0, (prev[previousBucket] || 0) - 1)
            }

            if (nextBucket && previousBucket !== nextBucket) {
                nextState[nextBucket] = (nextState[nextBucket] ?? prev[nextBucket] ?? 0) + 1
            }

            if ("Todo" in nextState) {
                nextState.Todo_task = nextState.Todo
            }

            return nextState
        })
    }

    // Sync state with URL when URL changes (e.g., back button or direct navigation)
    useEffect(() => {
        setFilterTasks(filterFromUrl);
        setCurrentPage(pageFromUrl);
    }, [filterFromUrl, pageFromUrl]);

    // Update URL when state changes
    const updateUrl = (filters, page) => {
        const params = new URLSearchParams();
        if (filters.search) params.set('search', filters.search);
        if (filters.status) params.set('status', filters.status);
        if (filters.project) params.set('project', filters.project);
        if (filters.assignedTo) params.set('assignedTo', filters.assignedTo);
        if (filters.startDate) params.set('startDate', filters.startDate);
        if (filters.endDate) params.set('endDate', filters.endDate);
        if (filters.dateRangeType) params.set('dateRangeType', filters.dateRangeType);
        if (page > 1) params.set('page', page);
        setSearchParams(params, { replace: true });
    };

    useEffect(() => {
        let timer;
        const currentFiltersString = JSON.stringify(filterTasks);
        const urlFiltersString = JSON.stringify(filterFromUrl);

        if (currentFiltersString !== urlFiltersString || currentPage !== pageFromUrl) {
            // Update URL if state is different
            updateUrl(filterTasks, currentPage);
        }

        if (hasActiveFilters) {
            timer = setTimeout(() => {
                handleSearch();
            }, 500);
        } else {
            taskData()
        }
        return () => {
            clearTimeout(timer)
        }
    }, [currentPage, filterTasks, deleteTaskData, sortConfig])



    return (
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-950 font-[Inter] transition-colors duration-200">

            <div id="page-header" className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-4 md:px-8 md:py-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                            <FaHome />
                            <FaChevronRight className="text-xs" />
                            <span>My Tasks</span>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage and track all your assigned tasks efficiently</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all">
                            <FaFileExport />
                            <span>Export</span>
                        </button> */}
                        <button
                            onClick={() => Navigate('/myTasks/create')}
                            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm"
                        >
                            <FaPlus />
                            <span>New Task</span>
                        </button>
                    </div>
                </div>
            </div>

            {loading && !getTasksData?.tasks?.length ? (
                <div className="p-8 space-y-8">
                    <RetangleSketon SkeletonWidth="100%" SkeletonHeight="150px" />
                    <RetangleSketon SkeletonWidth="100%" SkeletonHeight="400px" />
                </div>
            ) : (
                <div id="tasks-content" className="">
                    <div id="task-stats-section" className="px-4 py-4 md:px-8 md:py-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-950 border-b border-gray-200 dark:border-slate-800 overflow-x-auto no-scrollbar">

                        {/* Stats Section */}
                        <div id="task-stats-section" className="flex md:grid md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6 min-w-max md:min-w-0">

                            <div id="stat-all-tasks" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-5 hover:shadow-md transition-all cursor-pointer">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="w-11 h-11 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                                        <FaTasks className="text-gray-600 dark:text-gray-400 text-lg" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{getTasksData?.Total_task || 0}</h3>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">All Tasks</p>
                            </div>

                            <div id="stat-to-do" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-5 hover:shadow-md transition-all cursor-pointer">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="w-11 h-11 bg-blue-100 dark:bg-blue-950/40 rounded-lg flex items-center justify-center">
                                        <FaClipboardList className="text-blue-600 dark:text-blue-400 text-lg" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{todoCount}</h3>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">To Do</p>
                            </div>

                            <div id="stat-in-progress" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-5 hover:shadow-md transition-all cursor-pointer">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="w-11 h-11 bg-orange-100 dark:bg-orange-950/40 rounded-lg flex items-center justify-center">
                                        <FaSpinner className="text-orange-600 dark:text-orange-400 text-lg" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{inProgressCount}</h3>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Progress</p>
                            </div>

                            <div id="stat-completed" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-5 hover:shadow-md transition-all cursor-pointer">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="w-11 h-11 bg-green-100 dark:bg-green-950/40 rounded-lg flex items-center justify-center">
                                        <FaCheckCircle className="text-green-600 dark:text-green-400 text-lg" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{completedCount}</h3>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</p>
                            </div>

                            <div id="stat-overdue" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-5 hover:shadow-md transition-all cursor-pointer">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="w-11 h-11 bg-red-100 dark:bg-red-950/40 rounded-lg flex items-center justify-center">
                                        <FaExclamationTriangle className="text-red-600 dark:text-red-400 text-lg" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{overdueCount}</h3>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Overdue</p>
                            </div>
                        </div>
                    </div>
                    {/* Table Section */}
                    <div id="tasks-table-section" className="overflow-x-auto">
                        <TaskTable
                            memoizedTask={getTasksData}
                            currentPage={currentPage}
                            setCurrentPage={setCurrentPage}
                            totalPages={totalPages}
                            deleteTaskData={deleteTaskData}
                            setDeleteTaskData={setDeleteTaskData}
                            filterTasks={filterTasks}
                            setFilterTasks={setFilterTasks}
                            dataFrom="dashboard"
                            onTaskMutation={refreshTasks}
                            onTaskStatusUpdated={handleTaskStatusUpdated}
                            sortConfig={sortConfig}
                            setSortConfig={setSortConfig}
                        />
                    </div>

                    {/* Priority Breakdown & Timeline Sections - Static placeholders for future dynamic data */}
                    {/* Priority Breakdown & Timeline Sections - Dynamic Data */}
                    <div id="task-priority-breakdown" className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* High Priority */}
                        <div id="priority-high-card" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-red-100 dark:bg-red-950/40 rounded-lg flex items-center justify-center">
                                        <FaArrowUp className="text-red-600 dark:text-red-400 text-xl" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">High Priority</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Urgent tasks requiring attention</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {getTasksData?.tasks?.filter(t => t.priority === 'High').slice(0, 3).map((task, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/15 rounded-lg border border-red-100 dark:border-red-900/30">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                            <div className="overflow-hidden">
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate w-32" title={task.title}>{task.title}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Due {MonthDate(task.dueDate)}</p>
                                            </div>
                                        </div>
                                        <span className={`text-xs font-semibold ${task.status === 'Completed' ? 'text-green-600' : 'text-red-600'}`}>{task.status}</span>
                                    </div>
                                ))}
                                {getTasksData?.tasks?.filter(t => t.priority === 'High').length === 0 && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">No high priority tasks</p>
                                )}
                            </div>
                            <div className="mt-5 pt-5 border-t border-gray-200 dark:border-slate-800">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600 dark:text-gray-400">Total High Priority</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{getTasksData?.tasks?.filter(t => t.priority === 'High').length || 0} tasks</span>
                                </div>
                            </div>
                        </div>

                        {/* Medium Priority */}
                        <div id="priority-medium-card" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-950/40 rounded-lg flex items-center justify-center">
                                        <FaMinus className="text-yellow-600 dark:text-yellow-400 text-xl" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Medium Priority</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Standard workflow tasks</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {getTasksData?.tasks?.filter(t => t.priority === 'Medium').slice(0, 3).map((task, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950/15 rounded-lg border border-yellow-100 dark:border-yellow-900/30">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                            <div className="overflow-hidden">
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate w-32" title={task.title}>{task.title}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 text-nowrap">Due {MonthDate(task.dueDate)}</p>
                                            </div>
                                        </div>
                                        <span className={`text-xs font-semibold ${task.status === 'Completed' ? 'text-green-600' : 'text-yellow-600'}`}>{task.status}</span>
                                    </div>
                                ))}
                                {getTasksData?.tasks?.filter(t => t.priority === 'Medium').length === 0 && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">No medium priority tasks</p>
                                )}
                            </div>
                            <div className="mt-5 pt-5 border-t border-gray-200 dark:border-slate-800">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600 dark:text-gray-400">Total Medium Priority</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{getTasksData?.tasks?.filter(t => t.priority === 'Medium').length || 0} tasks</span>
                                </div>
                            </div>
                        </div>

                        {/* Low Priority */}
                        <div id="priority-low-card" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                                        <FaArrowUp className="text-gray-600 dark:text-gray-400 text-xl transform rotate-180" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Low Priority</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Tasks with flexible timelines</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {getTasksData?.tasks?.filter(t => t.priority === 'Low').slice(0, 3).map((task, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/40 rounded-lg border border-gray-200 dark:border-slate-800">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                                            <div className="overflow-hidden">
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate w-32" title={task.title}>{task.title}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 text-nowrap">Due {MonthDate(task.dueDate)}</p>
                                            </div>
                                        </div>
                                        <span className={`text-xs font-semibold ${task.status === 'Completed' ? 'text-green-600' : 'text-orange-600'}`}>{task.status}</span>
                                    </div>
                                ))}
                                {getTasksData?.tasks?.filter(t => t.priority === 'Low').length === 0 && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">No low priority tasks</p>
                                )}
                            </div>
                            <div className="mt-5 pt-5 border-t border-gray-200 dark:border-slate-800">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600 dark:text-gray-400">Total Low Priority</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{getTasksData?.tasks?.filter(t => t.priority === 'Low').length || 0} tasks</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div id="task-timeline-section" className="mt-8 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Task Timeline</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Upcoming deadlines and milestones</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {getTasksData?.tasks?.length > 0 ? (
                                [...getTasksData.tasks]
                                    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                                    .reduce((acc, task) => {
                                        const dateKey = new Date(task.dueDate).toDateString();
                                        if (!acc.find(g => g.date === dateKey)) {
                                            acc.push({ date: dateKey, tasks: [] });
                                        }
                                        acc.find(g => g.date === dateKey).tasks.push(task);
                                        return acc;
                                    }, [])
                                    .slice(0, 5) // Show top 5 dates groups max
                                    .map((group, groupIdx) => {
                                        const dateObj = new Date(group.date);
                                        const isToday = dateObj.toDateString() === new Date().toDateString();

                                        return (
                                            <div key={groupIdx} className="flex gap-6">
                                                <div className="flex flex-col items-center">
                                                    <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center flex-shrink-0 ${isToday ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400'}`}>
                                                        <span className="text-xs font-semibold uppercase">{dateObj.toLocaleString('default', { month: 'short' })}</span>
                                                        <span className="text-base font-bold">{dateObj.getDate()}</span>
                                                    </div>
                                                    <div className="w-px h-full bg-gray-200 dark:bg-slate-800 mt-2"></div>
                                                </div>
                                                <div className="flex-1 pb-6">
                                                    <div className="mb-2">
                                                        {isToday && <span className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-2 py-1 rounded-full">Today</span>}
                                                    </div>
                                                    <div className="space-y-3">
                                                        {group.tasks.map((task, taskIdx) => (
                                                            <div key={taskIdx} className={`p-4 rounded-lg border ${isToday ? 'bg-red-50 dark:bg-red-950/15 border-red-200 dark:border-red-900/30' : 'bg-gray-50 dark:bg-slate-800/40 border-gray-200 dark:border-slate-800'}`}>
                                                                <div className="flex items-start justify-between mb-2">
                                                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1 mr-2">{task.title}</h4>
                                                                    <span className={`px-2 py-1 text-xs font-semibold rounded shrink-0 ${task.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                                                        task.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                                                                            'bg-gray-200 text-gray-700'
                                                                        }`}>{task.status}</span>
                                                                </div>
                                                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 truncate">{task.project || 'No Project'}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                            ) : (
                                <p className="text-gray-500 text-center py-4">No tasks to display in timeline.</p>
                            )}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default TaskDashboard;
