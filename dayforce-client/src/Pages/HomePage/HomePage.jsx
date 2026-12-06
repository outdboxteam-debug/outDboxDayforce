import React, { useEffect, useState } from 'react';
import Dashboard from '../../Components/Home/Dashboard/Dashboard';
import { useParams } from 'react-router-dom';
import TaskDashboardPage from '../TaskDashboardPage/TaskDashboardPage';
import ProjectDashboardPage from '../ProjectDashboardPage/ProjectDashboardPage';
import SettingsPage from '../SettingsPage/SettingsPage';
import ReportPage from '../ReportPage/ReportPage';
import PageNotFound from '../NotFoundPage/PageNotFound';
import AttendancePage from '../AttendancePage/AttendancePage';
import LeaveManagementPage from '../LeaveManagement/LeaveManagementPage';
const HomePage = () => {
  const { page } = useParams();

  const Pages = [
    { PageName: 'dashboard', Component: <Dashboard /> },
    { PageName: 'myTasks', Component: <TaskDashboardPage /> },
    { PageName: 'project', Component: <ProjectDashboardPage /> },
    { PageName: 'settings', Component: <SettingsPage /> },
    // { PageName: 'reports', Component: <ReportPage /> },
    { PageName: 'attendance', Component: <AttendancePage /> },
    { PageName: 'leave-management', Component: <LeaveManagementPage /> },
  ];

  const activePage = Pages.find(
    (item) => item.PageName.toLowerCase() === (page || 'dashboard').toLowerCase()
  );

  return (
    <>
      {activePage ? activePage.Component : <PageNotFound message={"Page Not Found"} />}
    </>
  );
};

export default HomePage;
