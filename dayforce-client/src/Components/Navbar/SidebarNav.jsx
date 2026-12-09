import React from 'react';
import {
  FaHome, FaListAlt, FaFolder,
  FaChartLine, FaCalendarCheck, FaCog, FaPlusCircle,
  FaFolderPlus, FaUserPlus, FaRocket, FaMinus, FaCalendarAlt
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/LogoRectangle.png'

const SidebarNav = ({ activeItem, setActiveItem, isOpen, toggleSidebar }) => {
  const Navigate = useNavigate();

  const handleNavigation = (path, item) => {
    Navigate(path);
    if (setActiveItem) setActiveItem(item);
    if (window.innerWidth < 768 && toggleSidebar) toggleSidebar(); // Close on mobile nav
  };
  console.log(activeItem)

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-transparent backdrop-blur-sm bg-opacity-50 z-40 md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-950 h-screen flex flex-col border-r border-gray-200 dark:border-slate-800 flex-shrink-0 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div id="sidebar-header" className="px-4 py-3 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between overflow-hidden">
          <div className="flex items-center justify-center w-full overflow-hidden">
            <img src={logo} alt="OutDBox" className="h-24 w-full object-contain scale-150" />
          </div>
          {/* Mobile Close Button */}
          <button onClick={toggleSidebar} className="md:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
            <FaMinus className="transform rotate-45" />
          </button>
        </div>

        <nav id="sidebar-nav" className="flex-1 py-6 px-3 overflow-y-auto">
          <ul className="space-y-1">
            <li>
              <button onClick={() => handleNavigation('/dashboard', 'dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium nav-hover-effect dark:hover:bg-slate-900 ${activeItem === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'}`}>
                <FaHome className="text-lg" />
                <span>Dashboard</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigation('/myTasks', 'myTasks')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium nav-hover-effect dark:hover:bg-slate-900 ${activeItem === 'myTasks' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'}`}>
                <FaListAlt className="text-lg" />
                <span>My Tasks</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigation('/project', 'project')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium nav-hover-effect dark:hover:bg-slate-900 ${activeItem === 'project' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'}`}>
                <FaFolder className="text-lg" />
                <span>Projects</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigation('/attendance', 'attendance')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium nav-hover-effect dark:hover:bg-slate-900 ${activeItem === 'attendance' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'}`}>
                <FaCalendarCheck className="text-lg" />
                <span>Attendance</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigation('/leave-management', 'leave-management')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium nav-hover-effect dark:hover:bg-slate-900 ${activeItem === 'leave-management' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'}`}>
                <FaCalendarAlt className="text-lg" />
                <span>Leave Management</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigation('/settings', 'settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium nav-hover-effect dark:hover:bg-slate-900 ${activeItem === 'settings' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'}`}>
                <FaCog className="text-lg" />
                <span>Settings</span>
              </button>
            </li>
          </ul>
        </nav>


      </aside>
    </>
  );
};

export default SidebarNav;
