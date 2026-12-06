import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    FaEdit, FaTrash, FaAngleRight, FaAngleLeft, FaSearch, FaAngleDoubleRight,
    FaTasks, FaUsers, FaArrowUp, FaMinus, FaCalendar, FaEye, FaChevronLeft,
    FaChevronRight, FaChevronDown, FaFilter, FaSort, FaSortUp, FaSortDown, FaEllipsisV,
    FaCode, FaInfoCircle, FaRobot, FaLayerGroup, FaSpinner, FaFileExcel, FaHistory, FaClock,
    FaUser
} from "react-icons/fa";
import styles from '../TaskDashboard/Taskmanage.module.css'
import { GetAllUsers } from "../../Api/User";
import { useNavigate } from "react-router-dom";
import DeleteTask from "./DeleteTask";
import { DeleteTaskById, UpdateTaskStatus, ExportTasksExcel } from "../../Api/Task";
import { Tooltip as ReactTooltip } from 'react-tooltip'
import { MonthDate, ConvertDateToIST } from "../../Api/api";
import TableSkeleton from "../../Pages/LoadingPage/Skeleton/TableSkeleton";
import { toast } from 'react-hot-toast'
import DateRangeFilter from "../Common/DateRangeFilter";

const TaskTable = ({ memoizedTask, currentPage, setCurrentPage, totalPages, deleteTaskData, setDeleteTaskData,
    filterTasks, setFilterTasks, dataFrom, showTaskData, onTaskMutation, onTaskStatusUpdated, sortConfig, setSortConfig }) => {
    const Navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [statusUpdatingId, setStatusUpdatingId] = useState(null)
    const [userlist, setUserList] = useState([]);
    const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
    const [projectSearch, setProjectSearch] = useState("");
    const [isExporting, setIsExporting] = useState(false);
    const [historyModalTask, setHistoryModalTask] = useState(null);
    const [showUserDropdown, setShowUserDropdown] = useState(false)
    const [inputQuery, setInputQuery] = useState("")

    const [internalSortConfig, setInternalSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
    const activeSortConfig = sortConfig || internalSortConfig;
    const activeSetSortConfig = setSortConfig || setInternalSortConfig;

    useEffect(() => {
        const fetchAllUsers = async () => {
            try {
                const res = await GetAllUsers();
                if (res && res.users) {
                    setUserList(res.users);
                }
            } catch (error) {
                console.error("Error fetching users:", error);
            }
        };
        fetchAllUsers();
    }, []);
    const distinct_projects = JSON.parse(window.localStorage.getItem("distinct_projects"))
    const user = JSON.parse(window.localStorage.getItem("userData"))

    const assignedToOptions = useMemo(() => {
        const optionMap = new Map()

        const addOption = (value, label) => {
            const normalizedValue = typeof value === 'string' ? value.trim() : ''
            const normalizedLabel = typeof label === 'string' ? label.trim() : ''

            if (!normalizedValue || normalizedValue === 'undefined') {
                return
            }

            optionMap.set(normalizedValue, normalizedLabel || normalizedValue)
        }

        userlist.forEach((listUser) => {
            addOption(listUser?.email, listUser?.userName || listUser?.name || listUser?.email)
        })

        addOption(user?.email, user?.userName || user?.name || user?.email)

            ; (memoizedTask?.tasks || []).forEach((task) => {
                const assignees = Array.isArray(task?.assignedTo)
                    ? task.assignedTo
                    : (task?.assignedTo ? [task.assignedTo] : [])

                assignees.forEach((assignee) => {
                    addOption(assignee?.useremail, assignee?.userName || assignee?.useremail)
                })

                const createdByRaw = task?.CreatedBy
                if (!createdByRaw) {
                    return
                }

                const matchedCreator = userlist.find(
                    (listUser) => listUser?.email === createdByRaw || listUser?.userName === createdByRaw || listUser?.name === createdByRaw
                )

                addOption(
                    matchedCreator?.email || createdByRaw,
                    matchedCreator?.userName || matchedCreator?.name || createdByRaw
                )
            })

        return Array.from(optionMap.entries()).map(([value, label]) => ({ value, label }))
    }, [memoizedTask?.tasks, user?.email, user?.name, user?.userName, userlist])

    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(Number(currentPage) + 1);
        }
    };

    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage(Number(currentPage) - 1);
        }
    };
    const HandleFilterTasks = async (e) => {
        const Name = e.target.name;
        const value = e.target.value
        setCurrentPage(1)
        setFilterTasks({ ...filterTasks, [Name]: value })

    }

    const handleDateRangeChange = (range) => {
        setCurrentPage(1)
        setFilterTasks({
            ...filterTasks,
            startDate: range.startDate,
            endDate: range.endDate,
            dateRangeType: range.value
        })
    }
    const HandleDeletetask = async () => {
        setLoading(true)
        let res = await DeleteTaskById(deleteTaskData)
        toast.success(res.message)
        setLoading(false)
        setTimeout(() => {

            setDeleteTaskData(false)
        }, 2000);
    }

    const canEditTaskStatus = (task) => (
        task?.CreatedBy === user?.email ||
        task?.CreatedBy === user?.userName ||
        task?.assignedTo?.useremail === user?.email ||
        user?.isAdmin ||
        user?.email === 'admin@gmail.com'
    )

    const getStatusClasses = (status) => (
        status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
            status === 'In Progress' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                status === 'Over Due' || status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                    status === 'On Hold' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                        status === 'Closed' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            'bg-gray-50 text-gray-700 border-gray-200'
    )

    const getStatusDotClasses = (status) => (
        status === 'Completed' ? 'bg-green-500' :
            status === 'In Progress' ? 'bg-orange-500' :
                status === 'Over Due' || status === 'Rejected' ? 'bg-red-500' :
                    status === 'On Hold' ? 'bg-yellow-500' :
                        status === 'Closed' ? 'bg-indigo-500' :
                            'bg-gray-500'
    )

    const handleStatusChange = async (task, nextStatus) => {
        if (!nextStatus || task?.status === nextStatus) {
            return
        }

        try {
            setStatusUpdatingId(task?.id)
            if (typeof onTaskStatusUpdated === 'function') {
                onTaskStatusUpdated(task?.id, nextStatus)
            }
            const res = await UpdateTaskStatus(task?.id, nextStatus)
            toast.success(res?.message || "Task status updated successfully")
            if (typeof onTaskMutation === 'function') {
                onTaskMutation({ silent: true })
            }
        } catch (error) {
            console.error("Error updating task status:", error)
            if (typeof onTaskStatusUpdated === 'function') {
                onTaskStatusUpdated(task?.id, task?.status)
            }
            toast.error("Failed to update task status")
        } finally {
            setStatusUpdatingId(null)
        }
    }

    const handleSort = (key) => {
        let direction = 'asc';
        if (activeSortConfig?.key === key && activeSortConfig?.direction === 'asc') {
            direction = 'desc';
        }
        activeSetSortConfig({ key, direction });
    };

    const HandleExportToExcel = async () => {
        if (isExporting) return;

        const toastId = toast.loading("Preparing Excel export...");
        setIsExporting(true);
        try {
            const res = await ExportTasksExcel({
                ...filterTasks,
                sortBy: activeSortConfig?.key || 'createdAt',
                sortDir: activeSortConfig?.direction || 'desc'
            });

            // Create a blob from the response data
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `tasks_export_${new Date().toLocaleDateString()}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success("Tasks exported successfully!", { id: toastId });
        } catch (error) {
            console.error("Export error:", error);
            toast.error("Failed to export tasks", { id: toastId });
        } finally {
            setIsExporting(false);
        }
    }

    return (
        <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 relative">
                <AnimatePresence>
                    {isExporting && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute top-0 left-0 right-0 z-[100] h-1 bg-blue-100 overflow-hidden rounded-t-xl"
                        >
                            <motion.div
                                initial={{ x: "-100%" }}
                                animate={{ x: "100%" }}
                                transition={{
                                    repeat: Infinity,
                                    duration: 1,
                                    ease: "linear",
                                }}
                                className="h-full w-full bg-gradient-to-r from-transparent via-blue-600 to-transparent"
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
                {/* Filters Section */}
                <div className="overflow-x-auto custom-scrollbar w-full">
                    <div className="min-w-[1100px]">
                        <div className="px-6 py-5 border-b border-gray-200">
                            <div className="flex items-center justify-between gap-4 pb-1">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaSearch className="text-gray-400 text-sm" />
                                        </div>
                                        <input
                                            type="text"
                                            name="search"
                                            placeholder="Search tasks..."
                                            className="w-full sm:w-80 pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            value={filterTasks.search}
                                            onChange={(e) => HandleFilterTasks(e)}
                                        />
                                    </div>

                                    {dataFrom !== 'taskCard' && (
                                        <div className="relative">
                                            <div
                                                className="w-full sm:w-auto pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer relative z-10 min-w-[150px] flex items-center justify-between"
                                                onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
                                            >
                                                <span className="truncate max-w-[150px]">
                                                    {filterTasks.project && filterTasks.project.trim() !== "" ? filterTasks.project : "All Projects"}
                                                </span>
                                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                                    <FaChevronDown className="text-gray-400 text-xs" />
                                                </div>
                                            </div>

                                            {isProjectDropdownOpen && (
                                                <>
                                                    <div className="fixed inset-0 z-0" onClick={() => setIsProjectDropdownOpen(false)}></div>
                                                    <div className="absolute top-full left-0 mt-1 w-full sm:w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2">
                                                        <div className="relative mb-2">
                                                            <input
                                                                type="text"
                                                                className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                                placeholder="Search project..."
                                                                value={projectSearch}
                                                                onChange={(e) => setProjectSearch(e.target.value)}
                                                                onClick={(e) => e.stopPropagation()}
                                                                autoFocus
                                                            />
                                                            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                                                                <FaSearch className="text-gray-400 text-xs" />
                                                            </div>
                                                        </div>
                                                        <div className="max-h-48 overflow-y-auto custom-scrollbar">
                                                            <div
                                                                className={`px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-50 ${(!filterTasks.project || filterTasks.project === " ") ? 'bg-blue-50 text-blue-600' : 'text-gray-700'}`}
                                                                onClick={() => {
                                                                    HandleFilterTasks({ target: { name: 'project', value: '' } });
                                                                    setIsProjectDropdownOpen(false);
                                                                }}
                                                            >
                                                                All Projects
                                                            </div>
                                                            {(distinct_projects || [])
                                                                .filter(p => !projectSearch || p.toLowerCase().includes(projectSearch.toLowerCase()))
                                                                .map((val, i) => (
                                                                    <div
                                                                        key={i}
                                                                        className={`px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-50 ${filterTasks.project === val ? 'bg-blue-50 text-blue-600' : 'text-gray-700'}`}
                                                                        onClick={() => {
                                                                            HandleFilterTasks({ target: { name: 'project', value: val } });
                                                                            setIsProjectDropdownOpen(false);
                                                                        }}
                                                                    >
                                                                        {val}
                                                                    </div>
                                                                ))}
                                                            {(distinct_projects || []).filter(p => !projectSearch || p.toLowerCase().includes(projectSearch.toLowerCase())).length === 0 && (
                                                                <div className="px-3 py-2 text-sm text-gray-400 text-center">No projects found</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    <div className="relative">
                                        <select
                                            className="appearance-none pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                                            name="status"
                                            value={filterTasks.status || ""}
                                            onChange={(e) => HandleFilterTasks(e)}
                                        >
                                            <option value="">All Status</option>
                                            <option value="To Do">To Do</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Over Due">Over Due</option>
                                            <option value="Rejected">Rejected</option>
                                            <option value="Closed">Closed</option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                            <FaChevronDown className="text-gray-400 text-xs" />
                                        </div>
                                    </div>

                                    {/* Date Filter */}
                                    <DateRangeFilter
                                        onFilterChange={handleDateRangeChange}
                                        initialStartDate={filterTasks.startDate}
                                        initialEndDate={filterTasks.endDate}
                                        initialRangeType={filterTasks.dateRangeType}
                                    />
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search and select team member..."
                                            value={inputQuery}
                                            onChange={(e) => {
                                                setInputQuery(e.target.value);
                                                if (e.target.value === '') {
                                                    HandleFilterTasks({ target: { name: 'assignedTo', value: '' } });
                                                }
                                            }}
                                            onFocus={() => setShowUserDropdown(true)}
                                            className="w-full sm:w-72 pl-4 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                        />
                                        {showUserDropdown && inputQuery && (
                                            <>
                                                <div className="fixed inset-0 z-0" onClick={() => setShowUserDropdown(false)}></div>
                                                <div className="absolute z-10 w-full bg-white border border-gray-200 mt-1 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                                    {userlist.filter(u => u.userName.toLowerCase().includes(inputQuery.toLowerCase())).map(user => (
                                                        <div
                                                            key={user._id}
                                                            onClick={() => {
                                                                HandleFilterTasks({ target: { name: 'assignedTo', value: user.email } });
                                                                setInputQuery(user.userName);
                                                                setShowUserDropdown(false);
                                                            }}
                                                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm flex items-center gap-2 relative z-10"
                                                        >
                                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">
                                                                {user.userName.charAt(0)}
                                                            </div>
                                                            {user.userName}
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* <div className="relative">
                                <select
                                    className="appearance-none pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                                    name="assignedTo"
                                    value={filterTasks.assignedTo || ""}
                                    onChange={(e) => HandleFilterTasks(e)}
                                >
                                    <option value="">Assigned To</option>
                                    {assignedToOptions.map((option) => (
                                        <option key={option.value} value={option.value}>{option.label}</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <FaChevronDown className="text-gray-400 text-xs" />
                                </div>
                            </div> */}
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={HandleExportToExcel}
                                        disabled={isExporting}
                                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm ${isExporting
                                            ? 'bg-gray-400 cursor-not-allowed text-white'
                                            : 'bg-green-600 text-white hover:bg-green-700'
                                            }`}
                                    >
                                        {isExporting ? (
                                            <FaSpinner className="animate-spin text-xs" />
                                        ) : (
                                            <FaFileExcel className="text-xs" />
                                        )}
                                        <span>{isExporting ? 'Exporting...' : 'Export to Excel'}</span>
                                    </button>
                                </div>
                                {/* Extra Actions if needed */}
                                {/* <div className="flex items-center gap-3">
                            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                                <FaFilter />
                                <span>More Filters</span>
                            </button>
                        </div> */}
                            </div>
                        </div>

                        {/* Table Section */}
                        <div className="relative overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] min-h-[300px]">
                            {!memoizedTask?.tasks ? (
                                <div className="p-4">
                                    <TableSkeleton column={[{ Header: 'Skeleton' }]} len={dataFrom === 'taskCard' ? 5 : 8} />
                                </div>
                            ) : memoizedTask?.tasks?.length == 0 ? (
                                <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                                    <p className="text-lg">🙁❌ No task found... ❌</p>
                                </div>
                            ) : (
                                <>
                                    {loading && (
                                        <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] z-10 flex items-center justify-center animate-in fade-in duration-200">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                                                <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Refreshing...</span>
                                            </div>
                                        </div>
                                    )}
                                    <table className="w-full text-left border-collapse whitespace-nowrap">
                                        <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 shadow-sm">
                                            <tr>
                                                {[
                                                    { label: 'Task & Progress', key: 'title' },
                                                    { label: 'Team', key: 'team' },
                                                    { label: 'Project', key: 'project' },
                                                    { label: 'Status', key: 'status' },
                                                    { label: 'Priority', key: 'priority' },
                                                    { label: 'Assigned By', key: 'CreatedBy' },
                                                    { label: 'Assigned To', key: 'assignedTo.userName' },
                                                    { label: 'Spent Time', key: 'spentTime' },
                                                    { label: 'Due Date', key: 'dueDate' },
                                                    { label: 'Created At', key: 'createdAt' }
                                                ].map((col) => (
                                                    <th
                                                        key={col.key}
                                                        className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                                                        onClick={() => handleSort(col.key)}
                                                    >
                                                        <div className="flex items-center gap-1.5">
                                                            {col.label}
                                                            <span className="w-3">
                                                                {activeSortConfig?.key === col.key ? (
                                                                    activeSortConfig?.direction === 'asc' ? <FaSortUp className="text-blue-600" /> : <FaSortDown className="text-blue-600" />
                                                                ) : (
                                                                    <FaSort className="text-gray-300 opacity-0 group-hover:opacity-100" />
                                                                )}
                                                            </span>
                                                        </div>
                                                    </th>
                                                ))}
                                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {memoizedTask.tasks.map((task, index) => {
                                                const matchedUser = userlist.find(u => u?.email === task?.CreatedBy || u?.userName === task?.CreatedBy);

                                                return (
                                                    <tr key={index} className="hover:bg-gray-50 transition-all">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                    <FaCode className="text-blue-600" />
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="flex items-center gap-2">
                                                                        <p
                                                                            className="text-sm font-semibold text-gray-900 truncate max-w-[180px] cursor-pointer hover:underline hover:text-blue-600 transition-colors"
                                                                            title={task.title}
                                                                            onClick={() => {
                                                                                const taskId = task?.id;
                                                                                const url = `${window.location.origin}/project/${taskId}`;
                                                                                window.open(url, '_blank');
                                                                            }}
                                                                        >
                                                                            {task.title}
                                                                        </p>
                                                                        {task.description && (
                                                                            <FaInfoCircle
                                                                                className="text-gray-400 cursor-help hover:text-blue-500 transition-colors"
                                                                                data-tooltip-id={`desc-${task.id}`}
                                                                            />
                                                                        )}
                                                                        {task.aiEffort && task.aiEffort !== "-" && (
                                                                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[9px] font-bold border border-indigo-100 uppercase" title="AI Assisted">
                                                                                <FaRobot className="text-[10px]" />
                                                                                AI
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-3 mt-1">
                                                                        {task.subTasks && task.subTasks.length > 0 && (
                                                                            <span className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                                                                                <FaLayerGroup />
                                                                                {task.subTasks.filter(st => st.status?.toLowerCase() === 'completed').length}/{task.subTasks.length}
                                                                            </span>
                                                                        )}
                                                                        <span className="text-[10px] text-gray-400">#{task.id?.substring(0, 8)}</span>
                                                                    </div>
                                                                    {task.description && (
                                                                        <ReactTooltip
                                                                            id={`desc-${task.id}`}
                                                                            place="top"
                                                                            style={{
                                                                                backgroundColor: '#1f2937',
                                                                                color: 'white',
                                                                                borderRadius: '8px',
                                                                                padding: '8px 12px',
                                                                                maxWidth: '300px',
                                                                                fontSize: '11px',
                                                                                lineHeight: '1.4',
                                                                                zIndex: 100
                                                                            }}
                                                                        >
                                                                            <div className="line-clamp-4">{task.description}</div>
                                                                        </ReactTooltip>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">
                                                                <FaUsers className="text-[10px]" />
                                                                {task.team && task.team.length > 20 ? task.team.substring(0, 20) + '...' : task.team || 'Development'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-sm text-gray-900 font-medium">{task.project || 'Web Application'}</span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            {canEditTaskStatus(task) ? (
                                                                <div className="relative inline-flex items-center">
                                                                    <select
                                                                        value={task.status || "To Do"}
                                                                        disabled={statusUpdatingId === task?.id}
                                                                        onChange={(e) => handleStatusChange(task, e.target.value)}
                                                                        className={`appearance-none min-w-[132px] rounded-full border py-1 pl-6 pr-8 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-60 ${getStatusClasses(task.status)}`}
                                                                    >
                                                                        {["To Do", "In Progress", "On Hold", "Completed", "Rejected", "Over Due", "Closed"]
                                                                            .filter(statusOption => {
                                                                                const isOwner = task?.CreatedBy === user?.email || task?.CreatedBy === user?.userName || user?.isAdmin || user?.email === 'admin@gmail.com';
                                                                                if (isOwner) return true;
                                                                                // Assignee can only see Progress, Completed and Closed
                                                                                return ["In Progress", "Completed", "Closed"].includes(statusOption) || statusOption === task.status;
                                                                            })
                                                                            .map((statusOption) => (
                                                                                <option key={statusOption} value={statusOption}>
                                                                                    {statusOption}
                                                                                </option>
                                                                            ))}
                                                                    </select>
                                                                    <span className={`pointer-events-none absolute left-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full ${getStatusDotClasses(task.status)}`}></span>
                                                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">
                                                                        {statusUpdatingId === task?.id ? "..." : "▼"}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${getStatusClasses(task.status)}`}>
                                                                    <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotClasses(task.status)}`}></span>
                                                                    {task.status}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
                                                ${task.priority === 'High' ? 'bg-red-50 text-red-700' :
                                                                    task.priority === 'Medium' ? 'bg-yellow-50 text-yellow-700' :
                                                                        task.priority === 'Low' ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-700'
                                                                }`}>
                                                                {task.priority === 'High' && <FaArrowUp className="text-[10px]" />}
                                                                {task.priority === 'Medium' && <FaMinus className="text-[10px]" />}
                                                                {task.priority === 'Low' && <FaArrowUp className="text-[10px] transform rotate-180" />}
                                                                {task.priority || 'Low'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                                                                    {(matchedUser?.name || task?.CreatedBy)?.[0] || 'A'}
                                                                </div>
                                                                <span className="text-sm text-gray-900">{matchedUser?.name || task?.CreatedBy || 'Admin'}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                {(() => {
                                                                    const assignees = Array.isArray(task.assignedTo) ? task.assignedTo : (task.assignedTo ? [task.assignedTo] : []);
                                                                    if (assignees.length === 0) {
                                                                        return (
                                                                            <>
                                                                                <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">U</div>
                                                                                <span className="text-sm text-gray-900">Unassigned</span>
                                                                            </>
                                                                        );
                                                                    }
                                                                    const first = assignees[0];
                                                                    return (
                                                                        <>
                                                                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 border border-blue-200">
                                                                                {first.userName?.[0] || 'U'}
                                                                            </div>
                                                                            <span className="text-sm text-gray-900">
                                                                                {first.userName}
                                                                                {assignees.length > 1 && (
                                                                                    <span className="ml-1.5 text-[10px] font-bold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full">
                                                                                        +{assignees.length - 1}
                                                                                    </span>
                                                                                )}
                                                                            </span>
                                                                        </>
                                                                    );
                                                                })()}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col gap-1.5 min-w-[140px]">
                                                                <div className="flex items-center gap-1.5 mb-0.5">
                                                                    <span className="text-sm font-bold text-blue-600">{task.spentTime || 0}h</span>
                                                                    <span className="text-[10px] text-gray-400 font-medium">total logged</span>
                                                                </div>
                                                                <div className="flex flex-col gap-1 max-h-[100px] overflow-y-auto custom-scrollbar pr-1">
                                                                    {task.spentTimeHistory && task.spentTimeHistory.length > 0 ? (
                                                                        [...task.spentTimeHistory].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 1).map((log, idx) => (
                                                                            <div key={idx} className="group relative flex flex-col p-1.5 bg-gray-50 rounded border border-gray-100 hover:border-blue-200 transition-colors">
                                                                                <div className="flex items-center justify-between gap-2">
                                                                                    <span className="text-[10px] font-bold text-gray-700">{log.hours}h</span>
                                                                                    <span className="text-[9px] text-gray-400">{MonthDate(log.date)}</span>
                                                                                </div>
                                                                                {log.user && (
                                                                                    <span className="text-[8px] text-gray-400 truncate max-w-[100px]" title={log.user}>
                                                                                        {log.user.split('@')[0]}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        ))
                                                                    ) : (
                                                                        <span className="text-[10px] text-gray-300 italic">No logs yet</span>
                                                                    )}
                                                                    {task.spentTimeHistory && task.spentTimeHistory.length > 0 && (
                                                                        <button
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setHistoryModalTask(task);
                                                                            }}
                                                                            className="text-[9px] text-blue-500 font-bold cursor-pointer hover:underline text-left mt-0.5"
                                                                        >
                                                                            {task.spentTimeHistory.length > 1 ? `+${task.spentTimeHistory.length - 1} more logs` : 'View full history'}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            {(() => {
                                                                const dueDate = new Date(task.dueDate);
                                                                dueDate.setHours(0, 0, 0, 0);
                                                                const today = new Date();
                                                                today.setHours(0, 0, 0, 0);
                                                                const diffTime = dueDate - today;
                                                                const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

                                                                const formattedDate = MonthDate(task.dueDate);
                                                                let relativeLabel = "";
                                                                let urgencyClass = "text-gray-600 bg-gray-50 border-gray-100";

                                                                if (diffDays === 0) {
                                                                    relativeLabel = "Today";
                                                                    urgencyClass = "text-orange-700 bg-orange-50 border-orange-200";
                                                                } else if (diffDays === 1) {
                                                                    relativeLabel = "Tomorrow";
                                                                    urgencyClass = "text-blue-700 bg-blue-50 border-blue-200";
                                                                } else if (diffDays === -1) {
                                                                    relativeLabel = "Yesterday";
                                                                    urgencyClass = "text-red-700 bg-red-50 border-red-200 font-bold";
                                                                } else if (diffDays < 0) {
                                                                    relativeLabel = `${Math.abs(diffDays)}d Overdue`;
                                                                    urgencyClass = "text-red-700 bg-red-50 border-red-200 font-bold";
                                                                } else if (diffDays <= 3) {
                                                                    relativeLabel = `${diffDays} days left`;
                                                                    urgencyClass = "text-orange-600 bg-orange-50 border-orange-100";
                                                                }

                                                                return (
                                                                    <div className={`flex flex-col gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium ${urgencyClass} min-w-[120px]`}>
                                                                        <div className="flex items-center gap-1.5">
                                                                            <FaCalendar className="text-[10px] opacity-70" />
                                                                            <span className="font-bold">{formattedDate}</span>
                                                                        </div>
                                                                        {relativeLabel && (
                                                                            <span className="text-[10px] opacity-80 pl-4">({relativeLabel})</span>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })()}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col gap-1 px-3 py-1.5 rounded-lg border border-gray-100 bg-gray-50 text-xs font-medium text-gray-600 min-w-[140px]">
                                                                <div className="flex items-center gap-1.5">
                                                                    <FaClock className="text-[10px] opacity-70" />
                                                                    <span className="font-bold">{task.createdAt ? ConvertDateToIST(task.createdAt) : '-'}</span>
                                                                </div>

                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                {(task?.CreatedBy === user?.email || task?.CreatedBy === user?.userName || user?.isAdmin || user?.email === 'admin@gmail.com') ? (
                                                                    <>
                                                                        <button
                                                                            onClick={() => {
                                                                                Navigate("/myTasks/edit", {
                                                                                    state: {
                                                                                        EditTask: task,
                                                                                        edit: true,
                                                                                        navigateBack: '/myTasks'
                                                                                    },
                                                                                });
                                                                            }}
                                                                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-all"
                                                                            title="Edit!"
                                                                            data-tooltip-id="edit"
                                                                        >
                                                                            <FaEdit />
                                                                        </button>

                                                                        <button
                                                                            onClick={() => setDeleteTaskData(task?.id)}
                                                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"
                                                                            title="Delete!"
                                                                            data-tooltip-id="delete"
                                                                        >
                                                                            <FaTrash />
                                                                        </button>
                                                                    </>
                                                                ) : null}

                                                                <button
                                                                    onClick={() => {
                                                                        const taskId = task?.id;
                                                                        const url = `${window.location.origin}/project/${taskId}`;
                                                                        window.open(url, '_blank');
                                                                    }}
                                                                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                                                                    title="View Task!"
                                                                    data-tooltip-id="view-task"
                                                                >
                                                                    <FaEye />
                                                                </button>
                                                            </div>
                                                            <ReactTooltip style={{ zIndex: '2' }} id="edit" />
                                                            <ReactTooltip style={{ zIndex: '2' }} id="delete" />
                                                            <ReactTooltip style={{ zIndex: '2' }} id="view-task" />
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Pagination Section */}
                <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span>Showing {(memoizedTask?.skip + 1) || 0} - {Math.min(((currentPage - 1) * 25 + 25), memoizedTask?.Total_task || 0)} of {memoizedTask?.Total_task || 0} results</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrevious}
                            disabled={currentPage == 1}
                            className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            <FaChevronLeft className="text-xs" />
                        </button>

                        <div className="flex items-center gap-1">
                            {(() => {
                                const pages = [];
                                const maxVisible = 5;
                                let startPage = Math.max(1, currentPage - 2);
                                let endPage = Math.min(totalPages, startPage + maxVisible - 1);

                                if (endPage - startPage < maxVisible - 1) {
                                    startPage = Math.max(1, endPage - maxVisible + 1);
                                }

                                if (startPage > 1) {
                                    pages.push(
                                        <button key={1} onClick={() => setCurrentPage(1)} className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-all">1</button>
                                    );
                                    if (startPage > 2) pages.push(<span key="start-ellipsis" className="px-1 text-gray-500">...</span>);
                                }

                                for (let i = startPage; i <= endPage; i++) {
                                    pages.push(
                                        <button
                                            key={i}
                                            onClick={() => setCurrentPage(i)}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${currentPage === i
                                                ? 'bg-blue-600 text-white shadow-sm'
                                                : 'border border-gray-300 text-gray-700 hover:bg-white'
                                                }`}
                                        >
                                            {i}
                                        </button>
                                    );
                                }

                                if (endPage < totalPages) {
                                    if (endPage < totalPages - 1) pages.push(<span key="end-ellipsis" className="px-1 text-gray-500">...</span>);
                                    pages.push(
                                        <button key={totalPages} onClick={() => setCurrentPage(totalPages)} className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-all">{totalPages}</button>
                                    );
                                }
                                return pages;
                            })()}
                        </div>

                        <button
                            onClick={handleNext}
                            disabled={currentPage >= totalPages}
                            className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            <FaChevronRight className="text-xs" />
                        </button>

                        <div className="flex items-center gap-2 ml-2 border-l pl-4 border-gray-300">
                            <span className="text-sm text-gray-600">Go to:</span>
                            <input
                                type="number"
                                min="1"
                                max={totalPages}
                                className="w-16 px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        const val = parseInt(e.target.value);
                                        if (val >= 1 && val <= totalPages) {
                                            setCurrentPage(val);
                                            e.target.value = '';
                                        }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
            {deleteTaskData && <DeleteTask loading={loading} HandleDeletetask={HandleDeletetask} setDeleteTaskData={setDeleteTaskData} />}
            {/* Spent Time History Modal */}
            {historyModalTask && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setHistoryModalTask(null)}
                    ></div>
                    <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <FaHistory className="text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Time Log History</h3>
                                    <p className="text-xs text-gray-500 truncate max-w-[250px]">{historyModalTask.title}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setHistoryModalTask(null)}
                                className="p-2 hover:bg-white rounded-full text-gray-400 hover:text-gray-600 transition-colors shadow-sm"
                            >
                                <FaMinus />
                            </button>
                        </div>

                        <div className="px-6 py-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                            <div className="flex items-center gap-4 mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                <div className="flex-1">
                                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">Total Time Logged</p>
                                    <p className="text-3xl font-black text-blue-700">{historyModalTask.spentTime || 0}h</p>
                                </div>
                                <div className="w-px h-10 bg-blue-200"></div>
                                <div className="flex-1 text-right">
                                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">Total Logs</p>
                                    <p className="text-3xl font-black text-blue-700">{historyModalTask.spentTimeHistory?.length || 0}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {historyModalTask.spentTimeHistory && [...historyModalTask.spentTimeHistory].sort((a, b) => new Date(b.date) - new Date(a.date)).map((log, idx) => (
                                    <div key={idx} className="relative pl-6 pb-4 last:pb-0">
                                        {/* Timeline line */}
                                        {idx !== historyModalTask.spentTimeHistory.length - 1 && (
                                            <div className="absolute left-[7px] top-6 bottom-0 w-0.5 bg-gray-100"></div>
                                        )}
                                        {/* Timeline Dot */}
                                        <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-white border-2 border-blue-500 flex items-center justify-center z-10">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                        </div>

                                        <div className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md hover:border-blue-100 transition-all">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg font-black text-gray-900">{log.hours}h</span>
                                                    <span className="px-2 py-0.5 bg-green-50 text-green-600 rounded text-[10px] font-bold">Logged</span>
                                                </div>
                                                <span className="text-xs font-bold text-gray-500">{MonthDate(log.date)}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
                                                <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500 border border-gray-200">
                                                    {log.user?.[0]?.toUpperCase() || 'U'}
                                                </div>
                                                <span className="font-medium">{log.user}</span>
                                            </div>
                                            {log.comment && (
                                                <div className="p-3 bg-gray-50 rounded-lg text-xs text-gray-600 italic border-l-2 border-gray-200">
                                                    "{log.comment}"
                                                </div>
                                            )}
                                            <span className="mt-2 block text-[9px] text-gray-400">
                                                Actual log time: {ConvertDateToIST(log.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                            <button
                                onClick={() => setHistoryModalTask(null)}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default TaskTable
