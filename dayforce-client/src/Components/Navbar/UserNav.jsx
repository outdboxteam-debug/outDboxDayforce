import React, { useState } from "react";
import styles from './Navbar.module.css'
import logo from '../../assets/LogoRectangle.png'
import dropdown from '../../assets/svgs/dropdown.svg'
import { FaCog, FaSignOutAlt, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Logout } from "../../Api/User";
import NotificationDropdown from "./NotificationDropdown";
import ThemeToggle from "../Common/ThemeToggle";

export default function UserNav({ user }) {

  const [showDropdown, setShowDropdown] = useState(false);
  const Navigate = useNavigate();

  return (
    <>
      <header className="dark:bg-slate-900 dark:text-white border-b dark:border-slate-800 transition-colors duration-200">
        <div>
          <img src={logo} alt="OutDBox" className="h-11 w-24 object-contain" />
        </div>
        <div className="mr-6 flex items-center gap-4">
           <ThemeToggle />
           <NotificationDropdown />
           <div className={`${styles.AuthBox} ${styles.userNav} dark:border-slate-700`} onClick={(e) => {
             e.preventDefault();
             setShowDropdown(!showDropdown)
           }}>
             <div >
               <p>{user?.userName?.substring(0, 2).toUpperCase()}</p>
             </div>
             <div style={{ display: 'flex', gap: '5px' }} >
               <p style={{}} >{user?.userName}</p>
               <img src={dropdown} alt="login" height='20px' width='20px' className="dark:invert" />
             </div>
           </div>
        </div>

      </header>

      {showDropdown && (
        <div className="absolute top-[60px] right-4 w-72 bg-white dark:bg-slate-900 rounded-xl shadow-2xl z-50 border border-gray-100 dark:border-slate-800 overflow-hidden animate-slide-in font-[Inter] text-gray-800 dark:text-white">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-950/20">
            <div className="flex items-center gap-3 text-gray-800 dark:text-white font-semibold mb-1">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm">
                <FaUser />
              </div>
              <span className="truncate">{user?.userName}</span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 pl-11 truncate">{user?.email}</div>
            <div className="flex items-center gap-2 mt-2 pl-11">
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${user?.isAdmin ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' : 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'}`}>
                {user?.isAdmin ? "Admin" : "User"}
              </span>
            </div>
          </div>

          <div className="p-2 space-y-1">
            <button
              onClick={() => {
                Navigate('/Settings')
                setShowDropdown(false)
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 rounded-lg nav-hover-effect dark:hover:bg-slate-800"
            >
              <FaCog className="text-gray-400 dark:text-gray-500 group-hover:text-blue-500 transition-colors" />
              Settings
            </button>
            <div className="h-px bg-gray-100 dark:bg-slate-800 my-1"></div>
            <button
              onClick={() => {
                Logout()
                toast.success("Logout Successfully")
                setTimeout(() => {
                  Navigate('/login')
                }, 2000);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 rounded-lg nav-hover-effect dark:hover:bg-slate-800 group"
            >
              <FaSignOutAlt className="text-red-400 dark:text-red-500 group-hover:text-red-600 transition-colors" />
              Logout
            </button>
          </div>
        </div>
      )}

    </>
  )
}



