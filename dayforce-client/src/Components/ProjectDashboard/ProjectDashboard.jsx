import React, { useEffect, useState } from 'react';
import { GetTaskByProjects } from '../../Api/Task';
import { useNavigate } from 'react-router-dom';
import {
  FaTasks, FaHome, FaListAlt, FaFolder, FaUsers, FaChartLine, FaCalendarCheck,
  FaCog, FaPlusCircle, FaFolderPlus, FaUserPlus, FaRocket, FaBars, FaSearch,
  FaRegBell, FaRegEnvelope, FaChevronDown, FaChevronRight, FaFilter, FaSort,
  FaPlus, FaFolderOpen, FaCheckCircle, FaClock, FaTrophy, FaExclamationTriangle,
  FaArrowUp, FaArrowDown, FaMinus, FaThLarge, FaList, FaEllipsisV, FaCode,
  FaArrowRight, FaCalendarAlt, FaMobileAlt, FaBullhorn, FaServer, FaShieldAlt,
  FaDatabase, FaRobot, FaGraduationCap, FaChartPie, FaCheckDouble, FaLeaf,
  FaChevronLeft,
  FaSpinner
} from 'react-icons/fa';
import { RetangleSketon } from '../../Pages/LoadingPage/Skeleton/RetangleSketon';

const ProjectDashboard = () => {
  const [projectsData, setProjectsData] = useState({ Total_Project: 0, Completed_tasks: 0, InProgressTasks: 0, projects: [] });
  const [searchItem, setSearchItem] = useState('')
  const [loading, setLaoding] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const Navigate = useNavigate()

  useEffect(() => {
    const getTasks = async () => {
      try {
        setLaoding(true)
        const res = await GetTaskByProjects();
        setProjectsData(res);
        setLaoding(false)
      } catch (error) {
        console.log(error)
        setLaoding(false)
      }
    };

    getTasks();
  }, []);

  const filteredProjects = projectsData?.projects?.filter((project) =>
    project.ProjectName.toLowerCase().includes(searchItem.toLowerCase())
  ) || [];

  const totalOverdue = projectsData?.projects?.reduce((acc, curr) => acc + (curr.OverdueTasks || 0), 0) || 0;
  const TotalCompletedTasks = projectsData?.projects?.reduce((acc, curr) => acc + (curr.CompletedTasks || 0), 0) || 0;
  const TotalInProgressTasks = projectsData?.projects?.reduce((acc, curr) => acc + (curr.InProgressTasks || 0), 0) || 0;

  const getProjectTeamName = (project) => {
    if (project?.team) return project.team;
    if (project?.Team) return project.Team;
    if (project?.teamName) return project.teamName;
    if (project?.TeamName) return project.TeamName;

    const projectName = (project?.ProjectName || "").toLowerCase();
    if (projectName.includes("sales")) return "Sales Team";
    if (projectName.includes("design") || projectName.includes("graphics")) return "Design Team";
    if (projectName.includes("development") || projectName.includes("software")) return "Development Team";
    return "General Team";
  };

  // Themes for project cards to give them the varied look from the HTML
  const cardThemes = [
    { gradient: 'from-blue-500 to-indigo-600', iconBg: 'bg-blue-100', iconColor: 'text-blue-600', icon: FaCode },
    { gradient: 'from-purple-500 to-pink-600', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', icon: FaMobileAlt },
    { gradient: 'from-green-500 to-emerald-600', iconBg: 'bg-green-100', iconColor: 'text-green-600', icon: FaBullhorn },
    { gradient: 'from-orange-500 to-red-600', iconBg: 'bg-orange-100', iconColor: 'text-orange-600', icon: FaServer },
    { gradient: 'from-cyan-500 to-blue-600', iconBg: 'bg-cyan-100', iconColor: 'text-cyan-600', icon: FaShieldAlt },
    { gradient: 'from-yellow-500 to-orange-600', iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600', icon: FaDatabase },
  ];

  return (
    <div className="w-full">
      <div id="page-header" className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-4 md:px-8 md:py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
              <FaHome />
              <FaChevronRight className="text-xs" />
              <span className="text-gray-900 dark:text-white font-medium">Projects</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Project Overview</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage and track all your active projects and their progress</p>
          </div>
          {/* <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <button className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all text-sm md:text-base">
              <FaFilter />
              <span>Filter</span>
            </button>
            <button className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all text-sm md:text-base">
              <FaSort />
              <span>Sort By</span>
            </button>
            <button className="flex items-center gap-2 px-3 py-2 md:px-5 md:py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md text-sm md:text-base">
              <FaPlus />
              <span>New Project</span>
            </button>
          </div> */}
        </div>
      </div>

      <div id="projects-stats-section" className="px-4 py-4 md:px-8 md:py-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-950 border-b border-gray-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        {loading ? (
          <div className="space-y-6">
            <RetangleSketon SkeletonWidth="100%" SkeletonHeight="140px" />
            <RetangleSketon SkeletonWidth="100%" SkeletonHeight="420px" />
          </div>
        ) : (
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6 min-w-max md:min-w-0">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/40 rounded-lg flex items-center justify-center">
                  <FaFolderOpen className="text-blue-600 dark:text-blue-400 text-xl" />
                </div>
                {/* <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                    <FaArrowUp className="text-[10px]" />
                    12%
                  </span> */}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{projectsData?.Total_Project || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Projects</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-950/40 rounded-lg flex items-center justify-center">
                  <FaCheckCircle className="text-green-600 dark:text-green-400 text-xl" />
                </div>
                {/* <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold">
                    <FaArrowUp className="text-[10px]" />
                    8%
                  </span> */}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{(TotalCompletedTasks + TotalInProgressTasks + totalOverdue) || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</p>
            </div>

            {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <FaClock className="text-yellow-600 text-xl" />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-semibold">
                    <FaMinus className="text-[10px]" />
                    0%
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">4</h3>
                <p className="text-sm text-gray-600">On Hold</p>
              </div> */}

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-950/40 rounded-lg flex items-center justify-center">
                  <FaTrophy className="text-purple-600 dark:text-purple-400 text-xl" />
                </div>
                {/* <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold">
                    <FaArrowUp className="text-[10px]" />
                    15%
                  </span> */}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{TotalCompletedTasks || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-950/40 rounded-lg flex items-center justify-center">
                  <FaExclamationTriangle className="text-red-600 dark:text-red-400 text-xl" />
                </div>
                {/* <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 rounded-full text-xs font-semibold">
                    <FaArrowDown className="text-[10px]" />
                    5%
                  </span> */}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{totalOverdue}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">OverDue</p>
            </div>
            <div id="stat-in-progress" className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-5 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-950/40 rounded-lg flex items-center justify-center">
                  <FaSpinner className="text-orange-600 dark:text-orange-400 text-xl" />
                </div>
              </div>
              {/* Static placeholder */}
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{TotalInProgressTasks}</h3>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Progress</p>
            </div>
          </div>
        )}
      </div>

      {!loading && (
        <>
          <div id="filter-tabs-section" className="px-4 py-4 md:px-8 md:py-5 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all">
                  All Projects
                  <span className="ml-2 px-2 py-0.5 bg-blue-500 rounded-full text-xs">{projectsData?.Total_Project || 0}</span>
                </button>
                {/* <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition-all">
                  Active
                  <span className="ml-2 px-2 py-0.5 bg-gray-200 rounded-full text-xs">{projectsData?.InProgressTasks || 0}</span>
                </button>
                <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition-all">
                  On Hold
                  <span className="ml-2 px-2 py-0.5 bg-gray-200 rounded-full text-xs">4</span>
                </button>
                <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition-all">
                  Completed
                  <span className="ml-2 px-2 py-0.5 bg-gray-200 rounded-full text-xs">{projectsData?.Completed_tasks || 0}</span>
                </button> */}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <span>View:</span>
                  <button
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-200' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <FaThLarge />
                  </button>
                  <button
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-200' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
                    onClick={() => setViewMode('list')}
                  >
                    <FaList />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {!loading && (
        <div id="projects-grid-section" className="p-4 md:p-8">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">

              {filteredProjects.map((project, index) => {
                const theme = cardThemes[index % cardThemes.length];
                const ThemeIcon = theme.icon;
                const progress = project.TotalTasks ? Math.round((project.CompletedTasks / project.TotalTasks) * 100) : 0;
                const isOverdue = (project.OverdueTasks || 0) > 0;

                return (
                  <div key={index} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 hover:shadow-lg transition-all overflow-hidden group">
                    <div className={`h-2 bg-gradient-to-r ${theme.gradient}`}></div>
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 ${theme.iconBg} dark:bg-slate-800 rounded-lg flex items-center justify-center`}>
                            <ThemeIcon className={`${theme.iconColor} text-xl`} />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{project.ProjectName}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{getProjectTeamName(project)}</p>
                          </div>
                        </div>
                        <button className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-355 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all">
                          <FaEllipsisV />
                        </button>
                      </div>

                      {/* <p className="text-sm text-gray-600 mb-4 line-clamp-2">Project description placeholder. Manage and track tasks for {project.ProjectName}.</p> */}

                      <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{project.TotalTasks}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Total Tasks</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{project.CompletedTasks}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Completed</p>
                        </div>
                        <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{project.OverdueTasks}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Overdue</p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-700 dark:text-gray-300 font-medium">Progress</span>
                          <span className={`${theme.iconColor} font-bold`}>{progress}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full bg-gradient-to-r ${theme.gradient} rounded-full transition-all duration-500`} style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-slate-800">

                        <button
                          className={`flex items-center gap-2 px-4 py-2 ${project.TotalTasks === project.CompletedTasks ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-lg text-sm font-semibold transition-all`}
                          onClick={() => {
                            Navigate(`/project/taskInfo/${project.ProjectName} `, {
                              state: {
                                projectname: project.ProjectName,
                                tasks: project,
                                navigateBack: '/project'
                              },
                            });
                          }}
                        >
                          <span>View Tasks</span>
                          <FaArrowRight className="text-xs" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 ${project.TotalTasks === project.CompletedTasks ? 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400' : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'} rounded-full text-xs font-semibold`}>
                          <span className={`w-1.5 h-1.5 ${project.TotalTasks === project.CompletedTasks ? 'bg-green-500' : 'bg-blue-500'} rounded-full`}></span>
                          {project.TotalTasks === project.CompletedTasks ? 'Completed' : 'Active'}
                        </span>
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 rounded-full text-xs font-semibold">
                            <FaExclamationTriangle className="text-[10px]" />
                            Attention Needed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] min-h-[300px]">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-800">
                <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-slate-800 shadow-sm">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Project Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Progress</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Team</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-200 dark:divide-slate-850">
                  {filteredProjects.map((project, index) => {
                    const progress = project.TotalTasks ? Math.round((project.CompletedTasks / project.TotalTasks) * 100) : 0;
                    return (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-all">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-blue-100 dark:bg-blue-950/40 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400">
                              <FaFolder className="text-lg" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">{project.ProjectName}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">{getProjectTeamName(project)}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${project.TotalTasks === project.CompletedTasks ? 'bg-green-100 dark:bg-green-950/40 text-green-800 dark:text-green-400' : 'bg-blue-100 dark:bg-blue-950/40 text-blue-800 dark:text-blue-400'}`}>
                            {project.TotalTasks === project.CompletedTasks ? 'Completed' : 'Active'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="w-full max-w-xs">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-gray-600 dark:text-gray-400">{progress}%</span>
                            </div>
                            <div className="w-full h-2 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${progress}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex -space-x-2">
                            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg" alt="Member" className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900" />
                            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg" alt="Member" className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900" />
                            <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-gray-200 dark:bg-slate-800 flex items-center justify-center">
                              <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">+3</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          <button
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-medium"
                            onClick={() => {
                              Navigate(`/project/taskInfo/${project.ProjectName} `, {
                                state: {
                                  projectname: project.ProjectName,
                                  tasks: project,
                                  navigateBack: '/project'
                                },
                              });
                            }}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* <div id="footer-section" className="bg-white border-t border-gray-200 px-8 py-6 mt-8">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                <p>Showing <span className="font-semibold text-gray-900">{filteredProjects.length}</span> of <span className="font-semibold text-gray-900">{projectsData?.Total_Project || 0}</span> projects</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  <FaChevronLeft />
                </button>
                <button className="px-3 py-2 bg-blue-600 text-white rounded-lg font-semibold">1</button>
                <button className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-all">2</button>
                <button className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-all">
                  <FaChevronRight />
                </button>
              </div>
            </div>
          </div> */}
    </div>
  );
};

export default ProjectDashboard;
