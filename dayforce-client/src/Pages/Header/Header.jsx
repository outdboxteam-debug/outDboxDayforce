import React, { useEffect, useState } from 'react'
import { FaBars, FaSearch, FaEnvelope, FaChevronDown } from 'react-icons/fa'
import { Logout } from '../../Api/User'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import NotificationDropdown from '../../Components/Navbar/NotificationDropdown'
import ThemeToggle from '../../Components/Common/ThemeToggle'
import TimeZoneToggle from '../../Components/Navbar/TimeZoneToggle'

const Header = ({ onMenuClick }) => {
  const [user, setUser] = useState()
  const [showDropdown, setShowDropdown] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    setUser(JSON.parse(window.localStorage.getItem('userData')))
  }, [])

  const handleLogout = () => {
    Logout()
    toast.success("Logout Successfully")
    navigate('/login')
  }

  const handleMenuNavigate = () => {
    setShowDropdown(false)
    navigate('/settings')
  }

  return (
    <header id="header" className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-8 max-sm:px-4 py-4 flex items-center justify-between font-[Inter] transition-colors duration-200">
      <div id="header-left" className="flex items-center gap-6">
        <button
          className="lg:hidden text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          onClick={onMenuClick}
        >
          <FaBars className="text-xl" />
        </button>
      </div>

      <div id="header-right" className="flex items-center gap-4">
        <TimeZoneToggle />
        <ThemeToggle />
        <NotificationDropdown />
        <div className="h-8 w-px bg-gray-200 dark:bg-slate-800"></div>

        <div
          className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50 rounded-lg px-3 py-2 transition-all group relative"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          {user?.profileImage ? (
            <img src={user.profileImage} alt="User Avatar" className="w-9 h-9 rounded-full border-2 border-gray-200 dark:border-slate-700 object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center border-2 border-gray-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 font-bold">
              {user?.userName?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
          <div className="text-left hidden md:block">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{user?.userName || 'User'}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{user?.isAdmin ? "Admin" : "Employee"}</p>
          </div>
          <FaChevronDown className="text-gray-400 dark:text-gray-500 text-xs group-hover:text-gray-600 dark:group-hover:text-gray-300" />

          {/* Dropdown */}
          {showDropdown && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-gray-100 dark:border-slate-800 py-1 z-50 text-gray-800 dark:text-white">
              <button onClick={handleMenuNavigate} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 nav-hover-effect">
                Profile
              </button>
              <button onClick={handleMenuNavigate} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 nav-hover-effect">
                My Account
              </button>
              <button onClick={handleMenuNavigate} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 nav-hover-effect">
                Settings
              </button>
              <div className="h-px bg-gray-100 dark:bg-slate-850 my-1"></div>
              <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 nav-hover-effect">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
