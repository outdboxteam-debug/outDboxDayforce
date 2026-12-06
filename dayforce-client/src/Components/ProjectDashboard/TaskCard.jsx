import React, { useEffect, useState } from "react";
import TaskTable from "../Table/TaskTable";
import { filtersedTasks } from "../../Api/Task";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaHome, FaChevronRight, FaListAlt, FaCheckCircle, FaSpinner,
  FaArrowLeft, FaTasks, FaClipboardList, FaExclamationTriangle,
  FaArrowUp, FaMinus
} from 'react-icons/fa';
import { RetangleSketon } from "../../Pages/LoadingPage/Skeleton/RetangleSketon";

const TaskCard = ({ showTaskData }) => {
  const location = useLocation();
  const { projectname, tasks, navigateBack, StatefilterTasks } = location.state || {};
  const Navigate = useNavigate();

  const [filterTasks, setFilterTasks] = useState(StatefilterTasks || {
    status: '',
    project: projectname,
    search: '',
    assignedTo: '',
    startDate: '',
    endDate: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [getTasksData, setGetTasksData] = useState([]);
  const [TaskId, setTaskId] = useState(false);
  const [totalPages, setTotalPages] = useState();
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });

  const fetchTasks = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      let res = await filtersedTasks(currentPage - 1, filterTasks, sortConfig.key, sortConfig.direction);
      setGetTasksData(res);
      const pages = Math.ceil(res?.Total_task / 10);
      setTotalPages(pages);
      if (showSpinner) setLoading(false);
    } catch (error) {
      setGetTasksData({ tasks: [] });
      if (showSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [filterTasks, TaskId, currentPage, sortConfig]);

  const stats = {
    total: getTasksData?.Total_task ?? tasks?.TotalTasks ?? 0,
    completed: getTasksData?.Completed ?? tasks?.CompletedTasks ?? 0,
    inProgress: getTasksData?.In_Progress ?? tasks?.InProgressTasks ?? 0,
    overdue: getTasksData?.Over_Due ?? tasks?.OverdueTasks ?? 0,
    todo: getTasksData?.Todo ?? getTasksData?.Todo_task ?? 0,
    closed: getTasksData?.Closed ?? tasks?.ClosedTasks ?? 0
  };

  return (
    <div className="flex flex-col h-full w-full bg-gray-50 font-sans">
      {/* Header / Breadcrumb */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 md:px-8 md:py-5 flex-shrink-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full">
            <button
              onClick={() => Navigate(navigateBack || '/project')}
              className="p-2 mr-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-all flex-shrink-0"
              title="Go Back"
            >
              <FaArrowLeft />
            </button>
            <div className="overflow-hidden w-full">
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-1 overflow-x-auto whitespace-nowrap hide-scrollbar">
                <span className="cursor-pointer hover:text-blue-600 flex items-center gap-1 flex-shrink-0" onClick={() => Navigate('/project')}>
                  <FaHome /> Projects
                </span>
                <FaChevronRight className="text-xs flex-shrink-0" />
                <span className="font-medium text-gray-900 flex-shrink-0">{projectname}</span>
                <FaChevronRight className="text-xs flex-shrink-0" />
                <span className="text-gray-500 flex-shrink-0">Tasks</span>
              </div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">{projectname} Tasks</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Filterable Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-4 md:px-8 md:py-6">
        {loading ? (
          <div className="space-y-6">
            <RetangleSketon SkeletonWidth="100%" SkeletonHeight="140px" />
            <RetangleSketon SkeletonWidth="100%" SkeletonHeight="420px" />
          </div>
        ) : (
          <>

        {/* Stats Section 6-Cards */}
        <div id="task-stats-section" className="px-4 py-4 md:px-8 md:py-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-b border-gray-200 overflow-x-auto no-scrollbar">
          <div className="flex xl:grid xl:grid-cols-6 gap-4 md:gap-6 min-w-max xl:min-w-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 bg-gray-100 rounded-lg flex items-center justify-center">
                  <FaTasks className="text-gray-600 text-lg" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.total}</h3>
              <p className="text-sm font-medium text-gray-600">All Tasks</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FaClipboardList className="text-blue-600 text-lg" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.todo}</h3>
              <p className="text-sm font-medium text-gray-600">To Do</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 bg-orange-100 rounded-lg flex items-center justify-center">
                  <FaSpinner className="text-orange-600 text-lg" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.inProgress}</h3>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 bg-green-100 rounded-lg flex items-center justify-center">
                  <FaCheckCircle className="text-green-600 text-lg" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.completed}</h3>
              <p className="text-sm font-medium text-gray-600">Completed</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 bg-red-100 rounded-lg flex items-center justify-center">
                  <FaExclamationTriangle className="text-red-600 text-lg" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.overdue}</h3>
              <p className="text-sm font-medium text-gray-600">Overdue</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <FaCheckCircle className="text-indigo-600 text-lg" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.closed}</h3>
              <p className="text-sm font-medium text-gray-600">Closed</p>
            </div>
          </div>
        </div>
        {/* Task Table Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8 overflow-hidden overflow-x-auto">
          <TaskTable
            memoizedTask={getTasksData}
            totalPages={totalPages}
            setTotalPages={setTotalPages}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            filterTasks={filterTasks}
            setFilterTasks={setFilterTasks}
            dataFrom={'taskCard'}
            showTaskData={showTaskData}
            sortConfig={sortConfig}
            setSortConfig={setSortConfig}
            deleteTaskData={TaskId}
            setDeleteTaskData={setTaskId}
            onTaskMutation={fetchTasks}
          />
        </div>

        {/* Priority Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* High Priority */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <FaArrowUp className="text-red-600 text-xl" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">High Priority</h3>
                  <p className="text-sm text-gray-500">Urgent tasks</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {getTasksData?.tasks?.filter(t => t.priority === 'High').slice(0, 3).map((task, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-semibold text-gray-900 truncate w-32" title={task.title}>{task.title}</p>
                      <p className="text-xs text-gray-500">Due {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${task.status === 'Completed' ? 'text-green-600' : 'text-red-600'}`}>{task.status}</span>
                </div>
              ))}
              {getTasksData?.tasks?.filter(t => t.priority === 'High').length === 0 && (
                <p className="text-sm text-gray-500 text-center py-2">No high priority tasks</p>
              )}
            </div>
            <div className="mt-5 pt-5 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total High</span>
                <span className="font-bold text-gray-900">{getTasksData?.tasks?.filter(t => t.priority === 'High').length || 0} tasks</span>
              </div>
            </div>
          </div>

          {/* Medium Priority */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <FaMinus className="text-yellow-600 text-xl" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Medium Priority</h3>
                  <p className="text-sm text-gray-500">Standard tasks</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {getTasksData?.tasks?.filter(t => t.priority === 'Medium').slice(0, 3).map((task, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-semibold text-gray-900 truncate w-32" title={task.title}>{task.title}</p>
                      <p className="text-xs text-gray-500 text-nowrap">Due {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${task.status === 'Completed' ? 'text-green-600' : 'text-yellow-600'}`}>{task.status}</span>
                </div>
              ))}
              {getTasksData?.tasks?.filter(t => t.priority === 'Medium').length === 0 && (
                <p className="text-sm text-gray-500 text-center py-2">No medium priority tasks</p>
              )}
            </div>
            <div className="mt-5 pt-5 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total Medium</span>
                <span className="font-bold text-gray-900">{getTasksData?.tasks?.filter(t => t.priority === 'Medium').length || 0} tasks</span>
              </div>
            </div>
          </div>

          {/* Low Priority */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <FaArrowUp className="text-gray-600 text-xl transform rotate-180" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Low Priority</h3>
                  <p className="text-sm text-gray-500">Flexible tasks</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {getTasksData?.tasks?.filter(t => t.priority === 'Low').slice(0, 3).map((task, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-semibold text-gray-900 truncate w-32" title={task.title}>{task.title}</p>
                      <p className="text-xs text-gray-500 text-nowrap">Due {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${task.status === 'Completed' ? 'text-green-600' : 'text-orange-600'}`}>{task.status}</span>
                </div>
              ))}
              {getTasksData?.tasks?.filter(t => t.priority === 'Low').length === 0 && (
                <p className="text-sm text-gray-500 text-center py-2">No low priority tasks</p>
              )}
            </div>
            <div className="mt-5 pt-5 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total Low</span>
                <span className="font-bold text-gray-900">{getTasksData?.tasks?.filter(t => t.priority === 'Low').length || 0} tasks</span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Task Timeline</h3>
              <p className="text-sm text-gray-500">Upcoming deadlines and milestones</p>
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
                        <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center flex-shrink-0 ${isToday ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                          <span className="text-xs font-semibold uppercase">{dateObj.toLocaleString('default', { month: 'short' })}</span>
                          <span className="text-base font-bold">{dateObj.getDate()}</span>
                        </div>
                        <div className="w-px h-full bg-gray-200 mt-2"></div>
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="mb-2">
                          {isToday && <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full">Today</span>}
                        </div>
                        <div className="space-y-3">
                          {group.tasks.map((task, taskIdx) => (
                            <div key={taskIdx} className={`p-4 rounded-lg border ${isToday ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="text-sm font-semibold text-gray-900 line-clamp-1 mr-2">{task.title}</h4>
                                <span className={`px-2 py-1 text-xs font-semibold rounded shrink-0 ${task.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                  task.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                                    'bg-gray-200 text-gray-700'
                                  }`}>{task.status}</span>
                              </div>
                              <p className="text-xs text-gray-600 mb-2 truncate">{task.project || 'No Project'}</p>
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

          </>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
