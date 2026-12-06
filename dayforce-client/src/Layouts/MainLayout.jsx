import React, { useState, useEffect } from 'react';
import Header from '../Pages/Header/Header';
import SidebarNav from '../Components/Navbar/SidebarNav';
import { useLocation } from 'react-router-dom';

const MainLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();
    const [activeItem, setActiveItem] = useState('dashboard');

    useEffect(() => {
        const path = location.pathname;
        if (path.includes('/dashboard')) setActiveItem('dashboard');
        else if (path.includes('/myTasks')) setActiveItem('myTasks');
        else if (path.includes('/project')) setActiveItem('project');
        else if (path.includes('/reports')) setActiveItem('reports');
        else if (path.includes('/attendance')) setActiveItem('attendance');
        else if (path.includes('/settings')) setActiveItem('settings');
        else if (path === '/') setActiveItem('dashboard');
    }, [location]);

    return (
        <div className="flex h-screen w-full overflow-hidden bg-gray-50 dark:bg-slate-950 font-sans text-gray-900 dark:text-gray-100 transition-colors duration-200">
            <SidebarNav
                activeItem={activeItem}
                setActiveItem={setActiveItem}
                isOpen={isSidebarOpen}
                toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
                <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
