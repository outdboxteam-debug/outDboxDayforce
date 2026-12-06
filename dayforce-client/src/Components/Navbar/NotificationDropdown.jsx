import React, { useState, useEffect } from 'react';
import { FaBell, FaCheckDouble, FaCircle } from 'react-icons/fa';
import { getNotifications, markAsRead, markAllAsRead } from '../../Api/Notification';
import { formatDistanceToNow } from 'date-fns';
import { ConvertDateToIST, MonthDate } from '../../Api/api';
import { useNavigate } from 'react-router-dom';

const NotificationDropdown = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const fetchNotifications = async () => {
    const data = await getNotifications();
    setNotifications(data.notifications || []);
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      await markAsRead(notif.id);
      setNotifications(notifications.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
    }
    setIsOpen(false);
    if (notif.taskId === 'attendance') {
      navigate('/attendance');
    } else if (notif.taskId) {
      // Navigate to the correct task detail route defined in App.jsx
      navigate(`/project/${notif.taskId}`);
    }
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors nav-hover-effect rounded-full"
      >
        <FaBell className="text-xl" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-gray-100 dark:border-slate-800 z-50 overflow-hidden animate-slide-in">
            <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between bg-gray-50/50 dark:bg-slate-950/50">
              <h3 className="font-bold text-gray-800 dark:text-white">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium flex items-center gap-1"
                >
                  <FaCheckDouble /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400 italic">
                  No notifications yet
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={`p-4 border-b border-gray-50 dark:border-slate-800/60 hover:bg-blue-50/30 dark:hover:bg-slate-800/30 transition-colors cursor-pointer relative ${!n.isRead ? 'bg-blue-50/10 dark:bg-blue-900/10' : ''}`}
                  >
                    {!n.isRead && <FaCircle className="absolute top-4 right-4 text-[6px] text-blue-600 dark:text-blue-400" />}
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">
                        {n.senderName} <span className="font-normal text-gray-600 dark:text-gray-400">{n.message}</span>
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium truncate">
                        {n.taskTitle}
                      </p>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1" title={ConvertDateToIST(n.createdAt)}>
                        {n.createdAt ? formatDistanceToNow(
                          new Date(typeof n.createdAt === 'string' && n.createdAt.includes('T') && !n.createdAt.endsWith('Z') && !n.createdAt.includes('+') 
                            ? `${n.createdAt}Z` 
                            : n.createdAt), 
                          { addSuffix: true }
                        ) : 'recently'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-3 bg-gray-50 dark:bg-slate-950/50 text-center">
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/dashboard');
                }}
                className="text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium"
              >
                View all activity
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationDropdown;
