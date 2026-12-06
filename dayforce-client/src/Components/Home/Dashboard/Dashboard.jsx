import React, { useEffect, useState } from "react";
import Paichart from "./Chart/Paichart";
import Barchart from "./Chart/Barchart";
import { TasksData } from "../../../Api/Task";
import PageNotFound from "../../../Pages/NotFoundPage/PageNotFound";
import { Link, useNavigate } from "react-router-dom";
import { RetangleSketon } from "../../../Pages/LoadingPage/Skeleton/RetangleSketon";
import {
  FaTasks, FaArrowUp, FaChevronRight, FaSpinner, FaMinus,
  FaCheckCircle, FaExclamationTriangle, FaArrowDown, FaRedo,
  FaEllipsisV, FaFilter, FaCode, FaUsers, FaPaintBrush, FaBug,
  FaDatabase, FaFileAlt, FaMobileAlt, FaHome, FaDownload, FaPlus, FaSearch,
  FaBullhorn, FaVial, FaComment, FaEdit, FaExclamation, FaUserPlus,
  FaFolder, FaLaptopCode, FaShoppingCart, FaArrowRight, FaClipboardList, FaTimesCircle
} from "react-icons/fa";

const Dashboard = () => {
  const [taskData, setTaskData] = useState();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const getTask = async () => {
    setLoading(true);
    try {
      const res = await TasksData();
      setTaskData(res);
    } catch (error) {
      console.error("Failed to fetch task data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTask();
  }, []);

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <RetangleSketon SkeletonWidth={"100%"} SkeletonHeight={"4rem"} />
        <div className="grid grid-cols-4 gap-6">
          <RetangleSketon SkeletonWidth={"100%"} SkeletonHeight={"8rem"} len={4} />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <RetangleSketon SkeletonWidth={"100%"} SkeletonHeight={"20rem"} len={2} />
        </div>
      </div>
    )
  }

  if (taskData?.Total_task === 0) {
    return <PageNotFound />
  }

  const filteredRecentTasks = (taskData?.recent_tasks || []).filter((task) =>
    (task?.title || "").toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div id="dashboard-content" className=" font-[Inter]">

      {/* Page Header */}
      <div className="mb-8 px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <FaHome />
              <FaChevronRight className="text-xs" />
              <span>Dashboard</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your tasks today.</p>
          </div>
          <div className="flex items-center gap-3">
            {/* <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all">
              <FaDownload />
              <span>Export</span>
            </button> */}
            <Link to="/myTasks/create" className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm">
              <FaPlus />
              <span>New Task</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div id="stats-cards-section" className="px-4 md:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        {/* Total Tasks */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FaTasks className="text-blue-600 text-xl" />
            </div>
            {/* <div className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <FaArrowUp />
              <span>12%</span>
            </div> */}
          </div>
          <div className="mb-2">
            <h3 className="text-3xl font-bold text-gray-900">{taskData?.Total_task || 0}</h3>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Total Tasks</p>
            <FaChevronRight className="text-gray-400 text-xs" />
          </div>
        </div>

        {/* To Do */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <FaClipboardList className="text-indigo-600 text-xl" />
            </div>
          </div>
          <div className="mb-2">
            <h3 className="text-3xl font-bold text-gray-900">{taskData?.Todo ?? taskData?.Todo_task ?? 0}</h3>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">To Do</p>
            <FaChevronRight className="text-gray-400 text-xs" />
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <FaSpinner className="text-orange-600 text-xl animate-spin-slow" />
            </div>
            <div className="flex items-center gap-1 text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
              <FaMinus />
              <span>Active</span>
            </div>
          </div>
          <div className="mb-2">
            <h3 className="text-3xl font-bold text-gray-900">{taskData?.In_Progress || 0}</h3>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">In Progress</p>
            <FaChevronRight className="text-gray-400 text-xs" />
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <FaCheckCircle className="text-green-600 text-xl" />
            </div>
            {/* <div className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <FaArrowUp />
              <span>18%</span>
            </div> */}
          </div>
          <div className="mb-2">
            <h3 className="text-3xl font-bold text-gray-900">{taskData?.Completed || 0}</h3>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Completed</p>
            <FaChevronRight className="text-gray-400 text-xs" />
          </div>
        </div>

        {/* Over Due */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <FaExclamationTriangle className="text-red-600 text-xl" />
            </div>
            <div className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
              <FaArrowDown />
              <span>Action</span>
            </div>
          </div>
          <div className="mb-2">
            <h3 className="text-3xl font-bold text-gray-900">{taskData?.Over_Due || 0}</h3>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Over Due</p>
            <FaChevronRight className="text-gray-400 text-xs" />
          </div>
        </div>

        {/* Closed */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <FaTimesCircle className="text-gray-600 text-xl" />
            </div>
            <div className="flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded-full">
              <FaCheckCircle className="text-green-500" />
              <span>Final</span>
            </div>
          </div>
          <div className="mb-2">
            <h3 className="text-3xl font-bold text-gray-900">{taskData?.Closed || 0}</h3>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">Closed</p>
            <FaChevronRight className="text-gray-400 text-xs" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div id="charts-section" className="px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Task Status Distribution</h3>
              <p className="text-sm text-gray-500">Overview of all tasks by current status</p>
            </div>
          </div>
          <div className="h-[300px]">
            <Barchart Data={taskData} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Task Distribution by Status</h3>
              <p className="text-sm text-gray-500">Workload distribution across task statuses</p>
            </div>
          </div>
          <div className="h-[300px]">
            <Paichart Data={taskData} />
          </div>
        </div>
      </div>

      {/* Recent Tasks Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Recent Tasks</h3>
              <p className="text-sm text-gray-500">Latest task updates and assignments</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="search"
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                <FaFilter />
                <span>Filter</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] min-h-[300px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="sticky top-0 z-10 bg-gray-50 text-gray-600 text-xs uppercase font-semibold shadow-sm">
              <tr>
                <th className="px-6 py-4">Task Name</th>
                <th className="px-6 py-4">Team</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {filteredRecentTasks.map((task, index) => (
                <tr key={index} className="hover:bg-gray-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 text-blue-600">
                        <FaTasks />
                      </div>
                      <div>
                        <p className="w-[200px] font-semibold text-gray-900 whitespace-normal line-clamp-2">{task.title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">
                      <FaUsers className="text-[10px]" />
                      {task.team}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                        {task?.assignedTo?.userName?.[0] || 'U'}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">{task?.assignedTo?.userName}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
                                        ${task.status === 'Completed' ? 'bg-green-50 text-green-700' :
                        task.status === 'In Progress' ? 'bg-orange-50 text-orange-700' :
                        task.status === 'Closed' ? 'bg-indigo-50 text-indigo-700' :
                          task.status === 'Over Due' ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'
                      }`}>
                      <span className={`w-1.5 h-1.5 rounded-full 
                                            ${task.status === 'Completed' ? 'bg-green-500' :
                          task.status === 'In Progress' ? 'bg-orange-500' :
                          task.status === 'Closed' ? 'bg-indigo-500' :
                            task.status === 'Over Due' ? 'bg-red-500' : 'bg-gray-500'
                        }`}></span>
                      {task.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => navigate(`/project/${task?.id}`, { state: { showTaskData: { navigateBack: '/dashboard' } } })}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center gap-1"
                    >
                      View <FaChevronRight className="text-xs" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRecentTasks.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-500">
                    No tasks match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* <div id="additional-insights-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">

        <div id="team-performance-card" className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Team Performance</h3>
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
              <FaEllipsisV />
            </button>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FaCode className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Development</p>
                  <p className="text-xs text-gray-500">42 active tasks</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">87%</p>
                <p className="text-xs text-green-600">+5%</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full" style={{ width: '87%' }}></div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                  <FaPaintBrush className="text-pink-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Design</p>
                  <p className="text-xs text-gray-500">28 active tasks</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">92%</p>
                <p className="text-xs text-green-600">+8%</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-pink-600 h-2 rounded-full" style={{ width: '92%' }}></div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <FaBullhorn className="text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Marketing</p>
                  <p className="text-xs text-gray-500">35 active tasks</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">78%</p>
                <p className="text-xs text-red-600">-3%</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-orange-600 h-2 rounded-full" style={{ width: '78%' }}></div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FaVial className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">QA Testing</p>
                  <p className="text-xs text-gray-500">19 active tasks</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">85%</p>
                <p className="text-xs text-green-600">+2%</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
          </div>
        </div>

        <div id="upcoming-deadlines-card" className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Upcoming Deadlines</h3>
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
              <FaEllipsisV />
            </button>
          </div>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-lg flex flex-col items-center justify-center">
                <span className="text-xs font-semibold text-red-600">JAN</span>
                <span className="text-lg font-bold text-red-600">28</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">Implement user authentication</p>
                <p className="text-xs text-gray-600 mb-2">Web Application Project</p>
                <div className="flex items-center gap-2">
                  <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg" alt="User" className="w-5 h-5 rounded-full" />
                  <span className="text-xs text-gray-600">John Anderson</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-red-600">Today</span>
            </div>

            <div className="flex items-start gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex-shrink-0 w-12 h-12 bg-orange-100 rounded-lg flex flex-col items-center justify-center">
                <span className="text-xs font-semibold text-orange-600">JAN</span>
                <span className="text-lg font-bold text-orange-600">30</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">Write API documentation</p>
                <p className="text-xs text-gray-600 mb-2">Developer Portal</p>
                <div className="flex items-center gap-2">
                  <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-6.jpg" alt="User" className="w-5 h-5 rounded-full" />
                  <span className="text-xs text-gray-600">Emma Davis</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-orange-600">2 days</span>
            </div>

            <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex flex-col items-center justify-center">
                <span className="text-xs font-semibold text-blue-600">FEB</span>
                <span className="text-lg font-bold text-blue-600">02</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">Mobile app testing</p>
                <p className="text-xs text-gray-600 mb-2">Mobile Application</p>
                <div className="flex items-center gap-2">
                  <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-7.jpg" alt="User" className="w-5 h-5 rounded-full" />
                  <span className="text-xs text-gray-600">Lisa Martinez</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-blue-600">5 days</span>
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex flex-col items-center justify-center">
                <span className="text-xs font-semibold text-gray-600">FEB</span>
                <span className="text-lg font-bold text-gray-600">05</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">Database optimization</p>
                <p className="text-xs text-gray-600 mb-2">Backend Infrastructure</p>
                <div className="flex items-center gap-2">
                  <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg" alt="User" className="w-5 h-5 rounded-full" />
                  <span className="text-xs text-gray-600">David Kumar</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-gray-600">8 days</span>
            </div>
          </div>
        </div>

        <div id="recent-activity-card" className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
              <FaEllipsisV />
            </button>
          </div>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <FaCheckCircle className="text-green-600 text-xs" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 mb-1">
                  <span className="font-semibold">Sarah Wilson</span> completed
                  <span className="font-semibold">Design new landing page</span>
                </p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <FaPlus className="text-blue-600 text-xs" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 mb-1">
                  <span className="font-semibold">John Anderson</span> created new task
                  <span className="font-semibold">User authentication</span>
                </p>
                <p className="text-xs text-gray-500">4 hours ago</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <FaComment className="text-purple-600 text-xs" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 mb-1">
                  <span className="font-semibold">Mike Chen</span> commented on
                  <span className="font-semibold">Payment gateway bug</span>
                </p>
                <p class="text-xs text-gray-500">5 hours ago</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <FaEdit className="text-orange-600 text-xs" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 mb-1">
                  <span className="font-semibold">Emma Davis</span> updated
                  <span className="font-semibold">API documentation</span>
                </p>
                <p className="text-xs text-gray-500">6 hours ago</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <FaExclamation className="text-red-600 text-xs" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 mb-1">
                  <span className="font-semibold">System Alert:</span> Task
                  <span className="font-semibold">Payment gateway bug</span> is overdue
                </p>
                <p className="text-xs text-gray-500">8 hours ago</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <FaUserPlus className="text-indigo-600 text-xs" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 mb-1">
                  <span className="font-semibold">David Kumar</span> was assigned to
                  <span className="font-semibold">Database optimization</span>
                </p>
                <p className="text-xs text-gray-500">Yesterday</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                <FaFolder className="text-teal-600 text-xs" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 mb-1">
                  New project <span className="font-semibold">Mobile Application</span> was created
                </p>
                <p className="text-xs text-gray-500">2 days ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="project-overview-section" className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Project Overview</h3>
            <p className="text-sm text-gray-500">Active projects and their progress</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
            <span>View All Projects</span>
            <FaArrowRight />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <FaLaptopCode className="text-white text-xl" />
              </div>
              <span className="px-2 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">Active</span>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">Web Application</h4>
            <p className="text-sm text-gray-600 mb-4">Full-stack development project</p>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Progress</span>
                <span class="font-semibold text-gray-900">68%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '68%' }}></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <FaTasks />
                <span>42 tasks</span>
              </div>
              <div className="flex items-center gap-1">
                <FaUsers />
                <span>8 members</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <FaMobileAlt className="text-white text-xl" />
              </div>
              <span className="px-2 py-1 bg-purple-600 text-white text-xs font-semibold rounded-full">Active</span>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">Mobile Application</h4>
            <p className="text-sm text-gray-600 mb-4">iOS and Android app development</p>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Progress</span>
                <span class="font-semibold text-gray-900">45%</span>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <FaTasks />
                <span>28 tasks</span>
              </div>
              <div className="flex items-center gap-1">
                <FaUsers />
                <span>6 members</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center shadow-md">
                <FaShoppingCart className="text-white text-xl" />
              </div>
              <span className="px-2 py-1 bg-green-600 text-white text-xs font-semibold rounded-full">Active</span>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">E-commerce Platform</h4>
            <p className="text-sm text-gray-600 mb-4">Online shopping system</p>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Progress</span>
                <span class="font-semibold text-gray-900">82%</span>
              </div>
              <div className="w-full bg-green-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '82%' }}></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <FaTasks />
                <span>35 tasks</span>
              </div>
              <div className="flex items-center gap-1">
                <FaUsers />
                <span>5 members</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-5 border border-orange-200">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
                <FaBullhorn className="text-white text-xl" />
              </div>
              <span className="px-2 py-1 bg-orange-600 text-white text-xs font-semibold rounded-full">Active</span>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">Marketing Website</h4>
            <p className="text-sm text-gray-600 mb-4">Company promotional website</p>
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Progress</span>
                <span class="font-semibold text-gray-900">91%</span>
              </div>
              <div className="w-full bg-orange-200 rounded-full h-2">
                <div className="bg-orange-600 h-2 rounded-full" style={{ width: '91%' }}></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <FaTasks />
                <span>19 tasks</span>
              </div>
              <div className="flex items-center gap-1">
                <FaUsers />
                <span>4 members</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="team-members-section" className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Team Members</h3>
            <p className="text-sm text-gray-500">Your organization's active team members</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all">
            <FaUserPlus />
            <span>Invite Member</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="relative inline-block mb-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg" alt="User" className="w-20 h-20 rounded-full border-4 border-gray-200" />
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
            </div>
            <p className="text-sm font-semibold text-gray-900">John Anderson</p>
            <p className="text-xs text-gray-500">Project Manager</p>
          </div>

          <div className="text-center">
            <div className="relative inline-block mb-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg" alt="User" className="w-20 h-20 rounded-full border-4 border-gray-200" />
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
            </div>
            <p className="text-sm font-semibold text-gray-900">Sarah Wilson</p>
            <p className="text-xs text-gray-500">UI/UX Designer</p>
          </div>

          <div className="text-center">
            <div className="relative inline-block mb-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg" alt="User" className="w-20 h-20 rounded-full border-4 border-gray-200" />
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-yellow-500 border-2 border-white rounded-full"></span>
            </div>
            <p className="text-sm font-semibold text-gray-900">Mike Chen</p>
            <p className="text-xs text-gray-500">Backend Developer</p>
          </div>

          <div className="text-center">
            <div className="relative inline-block mb-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg" alt="User" className="w-20 h-20 rounded-full border-4 border-gray-200" />
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
            </div>
            <p className="text-sm font-semibold text-gray-900">David Kumar</p>
            <p className="text-xs text-gray-500">DevOps Engineer</p>
          </div>

          <div className="text-center">
            <div className="relative inline-block mb-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-6.jpg" alt="User" className="w-20 h-20 rounded-full border-4 border-gray-200" />
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-gray-400 border-2 border-white rounded-full"></span>
            </div>
            <p className="text-sm font-semibold text-gray-900">Emma Davis</p>
            <p className="text-xs text-gray-500">Technical Writer</p>
          </div>

          <div className="text-center">
            <div className="relative inline-block mb-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-7.jpg" alt="User" className="w-20 h-20 rounded-full border-4 border-gray-200" />
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
            </div>
            <p className="text-sm font-semibold text-gray-900">Lisa Martinez</p>
            <p className="text-xs text-gray-500">QA Engineer</p>
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default Dashboard;
