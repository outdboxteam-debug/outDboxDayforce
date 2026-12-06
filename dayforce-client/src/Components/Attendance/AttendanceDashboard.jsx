import React, { useEffect, useState } from 'react'
import {
    FaDownload, FaPrint, FaGear,
    FaUsers, FaArrowUp, FaClock, FaUserCheck, FaTriangleExclamation, FaArrowDown,
    FaRightToBracket, FaRightFromBracket, FaCalendarWeek, FaChevronRight, FaTrophy, FaMedal, FaAward,
    FaCalendarXmark, FaBuilding
} from 'react-icons/fa6'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { CheckIn, CheckOut, getAttendance, getAttendanceBySearch } from '../../Api/Attendance'
import { calculateTimeDifference, formatTime } from '../../Api/api'
import { get_all_holiday } from '../../Api/HolidaysApi'
import { toast } from 'react-hot-toast'
import TableSkeleton from '../../Pages/LoadingPage/Skeleton/TableSkeleton'
import AttendanceTable from './AttendanceTable'
import { Link, Links } from 'react-router-dom'
import { useTimeZone } from '../../Contexts/TimeZoneContext'



const AttendanceDashboard = () => {
    // Timezone
    const { ianaTimeZone, timeZoneAbbr, formatAttendanceTime } = useTimeZone()

    // State
    const [currentPage, setCurrentPage] = useState(1)
    const [userAttendance, setUserAttendance] = useState({ attendance: [], total_attendance: 0 })
    const [filterAttendance, setFilterAttendance] = useState({ Date: '', search: '', startDate: '', endDate: '', dateRangeType: 'all' })
    const [loading, setLoading] = useState(false)
    const [attendanceLoading, setAttendanceLoading] = useState({ CheckIn: false, CheckOut: false })
    const [todayTotalHours, setTodayTotalHours] = useState('0')
    const [weekTotalHours, setWeekTotalHours] = useState('0 hrs, 0 mins')
    const [currentTime, setCurrentTime] = useState(new Date())
    const [holidays, setHolidays] = useState([])

    const userData = JSON.parse(window.localStorage.getItem("userData"))

    // Effects
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000)
        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        let timer
        if (filterAttendance.search !== '' || filterAttendance.Date !== '' || filterAttendance.startDate || filterAttendance.endDate) {
            timer = setTimeout(() => {
                handleSearch()
            }, 500)
        } else {
            handleGetAttendance()
        }
        return () => clearTimeout(timer)
    }, [currentPage, filterAttendance])

    useEffect(() => {
        setTodayTotalHours(getTodayTotalHours())
        setWeekTotalHours(getThisWeekTotalHours())
    }, [userAttendance])

    useEffect(() => {
        const fetchHolidays = async () => {
            const response = await get_all_holiday()
            setHolidays(response?.data)
        }
        fetchHolidays()
    }, [])

    // Logic
    const handleSearch = async () => {
        try {
            let res = await getAttendanceBySearch(currentPage - 1, filterAttendance)
            setUserAttendance(res)
        } catch (error) {
            setUserAttendance((prev) => prev?.attendance ? prev : { attendance: [], total_attendance: 0 })
        }
    }

    const handleGetAttendance = async () => {
        try {
            setLoading(true)
            const res = await getAttendance(currentPage - 1)
            setUserAttendance(res)
            setLoading(false)
        } catch (error) {
            setUserAttendance((prev) => prev?.attendance ? prev : { attendance: [], total_attendance: 0 })
            setLoading(false)
        }
    }

    const handleCheckIn = async () => {
        try {
            setAttendanceLoading({ ...attendanceLoading, CheckIn: true })
            const res = await CheckIn()
            setAttendanceLoading({ ...attendanceLoading, CheckIn: false })
            toast.success(res.message)
            setTimeout(() => handleGetAttendance(), 4000)
        } catch (error) {
            const message = error.response?.data?.error || "Check-in failed"
            toast.error(message)
            setAttendanceLoading({ ...attendanceLoading, CheckIn: false })
        }
    }

    const handleCheckOut = async () => {
        try {
            setAttendanceLoading({ ...attendanceLoading, CheckOut: true })
            const res = await CheckOut()
            setAttendanceLoading({ ...attendanceLoading, CheckOut: false })
            toast.success(res.message)
            setTimeout(() => handleGetAttendance(), 4000)
        } catch (error) {
            const message = error.response?.data?.error || "Check-out failed"
            toast.error(message)
            setAttendanceLoading({ ...attendanceLoading, CheckOut: false })
        }
    }

    const getTodayTotalHours = () => {
        const now = new Date()
        const today = now.toDateString()
        const email = userData?.email
        const todayAttendance = userAttendance?.attendance?.filter((record) => record.userdetails?.email === email)
        const todayRecord = todayAttendance?.find((record) => {
            const recordDate = record?.Date ? new Date(record.Date).toDateString() : null
            return recordDate === today
        })

        if (todayRecord && todayRecord.checkIN) {
            let endTime = todayRecord.checkout;
            if (!endTime) {
                const now = new Date();
                endTime = now.toLocaleTimeString('en-GB', { hour12: false });
            }
            return calculateTimeDifference(todayRecord.checkIN, endTime)
        }
        return '0 hrs, 0 mins'
    }

    const getCheckInTime = () => {
        const now = new Date().toDateString()
        const record = userAttendance?.attendance?.find(r => r.userdetails?.email === userData?.email && new Date(r.Date).toDateString() === now)
        if (record?.checkIN) {
            return formatAttendanceTime(record.checkIN, record.Date);
        }
        return '--:--';
    }

    const parseTimeToDate = (baseDate, timeValue) => {
        if (!baseDate || !timeValue) return null

        const isoDate = new Date(timeValue)
        if (!isNaN(isoDate.getTime())) return isoDate

        if (typeof timeValue === 'string' && /^\d{1,2}:\d{2}(:\d{2})?$/.test(timeValue)) {
            const [h, m, s = '0'] = timeValue.split(':')
            const parsed = new Date(baseDate)
            parsed.setHours(Number(h), Number(m), Number(s), 0)
            return parsed
        }

        return null
    }

    const getThisWeekTotalHours = () => {
        const email = userData?.email
        if (!email) return '0 hrs, 0 mins'

        const now = new Date()
        const day = now.getDay()
        const weekStart = new Date(now)
        weekStart.setHours(0, 0, 0, 0)
        weekStart.setDate(now.getDate() - day)

        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 7)

        const totalMinutes = (userAttendance?.attendance || [])
            .filter((record) => record?.userdetails?.email === email && record?.checkIN && record?.checkout && record?.Date)
            .reduce((acc, record) => {
                const recordDate = new Date(record.Date)
                if (recordDate < weekStart || recordDate >= weekEnd) return acc

                const start = parseTimeToDate(recordDate, record.checkIN)
                const end = parseTimeToDate(recordDate, record.checkout)
                if (!start || !end) return acc

                const diff = Math.floor((end - start) / 60000)
                if (diff <= 0) return acc
                return acc + diff
            }, 0)

        const hrs = Math.floor(totalMinutes / 60)
        const mins = totalMinutes % 60
        return `${hrs} hrs, ${mins} mins`
    }

    // Dummy data for charts (replace with real analytics if available)
    const weeklyData = [
        { name: 'Mon', value: 38 },
        { name: 'Tue', value: 42 },
        { name: 'Wed', value: 40 },
        { name: 'Thu', value: 39 },
        { name: 'Fri', value: 38 },
        { name: 'Sat', value: 15 },
        { name: 'Sun', value: 12 },
    ]

    const statusData = [
        { name: 'Present', value: 125, color: '#10B981' },
        { name: 'Late', value: 8, color: '#c7b632' },
        { name: 'Leave', value: 6, color: '#34757c' },
        { name: 'Absent', value: 3, color: '#EF4444' },
    ]

    const totalPages = Math.ceil(userAttendance?.total_attendance / 10) || 1

    return (
        <div className="font-[Inter] text-gray-900 dark:text-white w-full bg-gray-50 dark:bg-slate-950 min-h-screen">
            {/* Page Header */}
            <div id="page-header" className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-4 md:px-8 md:py-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6">
                    <div>
                        <div className="flex items-center gap-2 text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-2">
                            <FaBuilding />
                            <FaChevronRight className="text-[10px] md:text-xs" />
                            <span className="text-gray-900 dark:text-white font-medium">Attendance</span>
                        </div>
                        <div className="flex items-center gap-3 md:gap-4">
                            <div className="w-10 h-10 md:w-14 md:h-14 bg-blue-100 dark:bg-blue-950/40 rounded-xl flex items-center justify-center">
                                <FaCalendarWeek className="text-blue-600 dark:text-blue-400 text-lg md:text-2xl" />
                            </div>
                            <div>
                                <h1 className="text-xl md:text-3xl font-bold text-gray-900 dark:text-white">Attendance Tracking</h1>
                                <p className="text-xs md:text-base text-gray-600 dark:text-gray-400 mt-1">Monitor employee check-ins, check-outs and working hours</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                        {/* <button className="flex-shrink-0 flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all text-xs md:text-base">
                            <FaDownload />
                            <span>Export</span>
                        </button>
                        <button className="flex-shrink-0 flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all text-xs md:text-base">
                            <FaPrint />
                            <span>Print</span>
                        </button> */}
                        <Link to='/settings' className="flex-shrink-0 flex items-center gap-2 px-4 py-2 md:px-5 md:py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md text-xs md:text-base">
                            <FaGear />
                            <span>Settings</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div id="summary-cards-section" className="px-4 py-4 md:px-8 md:py-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-950 border-b border-gray-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
                <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 min-w-max md:min-w-0">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-4 md:p-6 min-w-[240px]">
                        <div className="flex items-center justify-between mb-3 md:mb-4">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 dark:bg-blue-950/40 rounded-lg flex items-center justify-center">
                                <FaUsers className="text-blue-600 dark:text-blue-400 text-lg md:text-xl" />
                            </div>
                        </div>
                        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">{userAttendance?.total_attendance || 0}</h3>
                        <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 mb-3">Total Attendance</p>
                        {/* <div className="flex items-center gap-2 text-xs">
                            <span className="text-green-600 font-semibold flex items-center gap-1">
                                <FaArrowUp />
                                12%
                            </span>
                            <span className="text-gray-500">vs last month</span>
                        </div> */}
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-4 md:p-6 min-w-[240px]">
                        <div className="flex items-center justify-between mb-3 md:mb-4">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-green-100 dark:bg-green-950/40 rounded-lg flex items-center justify-center">
                                <FaClock className="text-green-600 dark:text-green-400 text-lg md:text-xl" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2 mb-1">
                            <div>
                                <p className="text-[10px] md:text-xs text-gray-600 dark:text-gray-400">Hours Worked Today</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">{todayTotalHours}</p>
                            </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-slate-800 rounded-full h-2">
                            <div className="bg-green-600 h-2 rounded-full" style={{ width: '93.75%' }}></div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Check-in/out Section */}
            <div id="check-in-out-section" className="px-4 py-4 md:px-8 md:py-6 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-1">Quick Actions</h2>
                        <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Check in or check out for today</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
                        <div className="text-left sm:text-right sm:mr-6 flex flex-row sm:flex-col justify-between sm:justify-start items-center sm:items-end gap-2 sm:gap-0 bg-gray-50 dark:bg-slate-800 sm:bg-transparent p-2 sm:p-0 rounded-lg">
                            <span className="text-xs text-gray-500 sm:hidden">Current Time:</span>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">Current Time ({timeZoneAbbr})</p>
                                <p className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: ianaTimeZone })}</p>
                                <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400">{currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: ianaTimeZone })}</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleCheckIn}
                                disabled={attendanceLoading.CheckIn}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 md:gap-3 px-4 py-3 md:px-8 md:py-4 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                                <FaRightToBracket className="text-lg md:text-xl" />
                                <div className="text-left">
                                    <div className="text-sm md:text-lg">{attendanceLoading.CheckIn ? 'Processing...' : 'Check In'}</div>
                                    <div className="text-[10px] md:text-xs opacity-90 hidden sm:block">Start your day</div>
                                </div>
                            </button>
                            <button
                                onClick={handleCheckOut}
                                disabled={attendanceLoading.CheckOut}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 md:gap-3 px-4 py-3 md:px-8 md:py-4 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                                <FaRightFromBracket className="text-lg md:text-xl" />
                                <div className="text-left">
                                    <div className="text-sm md:text-lg">{attendanceLoading.CheckOut ? 'Processing...' : 'Check Out'}</div>
                                    <div className="text-[10px] md:text-xs hidden sm:block">End your day</div>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-4 md:mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                    <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/10 border border-green-200 dark:border-green-900/30 rounded-lg p-3 md:p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-green-600 rounded-lg flex items-center justify-center">
                                <FaClock className="text-white text-sm md:text-base" />
                            </div>
                            <div>
                                <p className="text-[10px] md:text-xs text-gray-600 dark:text-gray-400">Last Check In</p>
                                <p className="text-base md:text-lg font-bold text-gray-900 dark:text-white">{getCheckInTime()}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-slate-900/40 dark:to-slate-950/20 border border-blue-200 dark:border-slate-800 rounded-lg p-3 md:p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                                <FaMedal className="text-white text-sm md:text-base" />
                            </div>
                            <div>
                                <p className="text-[10px] md:text-xs text-gray-600 dark:text-gray-400">Hours Worked Today</p>
                                <p className="text-base md:text-lg font-bold text-gray-900 dark:text-white">{todayTotalHours}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/10 border border-purple-200 dark:border-purple-900/30 rounded-lg p-3 md:p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                                <FaCalendarWeek className="text-white text-sm md:text-base" />
                            </div>
                            <div>
                                <p className="text-[10px] md:text-xs text-gray-600 dark:text-gray-400">This Week Total</p>
                                <p className="text-base md:text-lg font-bold text-gray-900 dark:text-white">{weekTotalHours}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance Table Component */}
            <div id="attendance-table-section" className="px-4 py-4 md:px-8 md:py-6 bg-gray-50 dark:bg-slate-950">
                <AttendanceTable
                    attendanceData={userAttendance}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    filterAttendance={filterAttendance}
                    setFilterAttendance={setFilterAttendance}
                    loading={loading}
                    handleRefresh={handleGetAttendance}
                />
            </div>

            {/* Analytics Section */}
            <div id="analytics-section" className="px-4 py-4 md:px-8 md:py-8 bg-white dark:bg-slate-900">
                {/* <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Attendance Analytics</h2>
                    <p className="text-gray-600 mt-1">Visual insights and trends</p>
                </div> */}

                {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm min-h-[350px]">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Weekly Attendance Trend</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={weeklyData}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#04383f" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#04383f" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" />
                                <YAxis />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <Tooltip />
                                <Area type="monotone" dataKey="value" stroke="#04383f" fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm min-h-[350px]">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Status Distribution</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    innerRadius={60}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div> */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-2 md:p-4 shadow-sm max-h-[400px] overflow-y-auto custom-scrollbar">
                        <h3 className="text-lg font-bold bg-white dark:bg-slate-900 text-gray-900 dark:text-white mb-4 sticky top-0 pb-2">Holidays ({new Date().getFullYear()})</h3>
                        <div className="space-y-4">
                            {holidays && holidays.length > 0 && holidays[0]?.holidays?.length > 0 ? (
                                holidays[0].holidays.map((holiday, index) => {
                                    const date = new Date(holiday.date);
                                    const isPast = date < new Date();
                                    return (
                                        <div key={index} className={`flex items-center justify-between p-3 rounded-lg border ${isPast ? 'bg-gray-50 dark:bg-slate-800 border-gray-100 dark:border-slate-800 opacity-60' : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors'}`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`flex flex-col items-center justify-center w-10 h-10 rounded-lg ${holiday.type === 'Mandatory' ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400' : 'bg-yellow-50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-450'}`}>
                                                    <span className="text-xs font-bold">{date.getDate()}</span>
                                                    <span className="text-[10px] uppercase">{date.toLocaleString('default', { month: 'short' })}</span>
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-semibold ${isPast ? 'text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>{holiday.name}</p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">{date.toLocaleDateString([], { weekday: 'long' })}</p>
                                                </div>
                                            </div>
                                            <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${holiday.type === 'Mandatory' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {holiday.type}
                                            </span>
                                        </div>
                                    )
                                })
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No holidays found.</p>
                            )}
                        </div>
                    </div>

                    {/* <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Top Performers</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-bold text-yellow-600">1</span>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">RT</div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900">Robert Taylor</p>
                                    <p className="text-xs text-gray-500">100% attendance</p>
                                </div>
                                <FaTrophy className="text-yellow-500" />
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-bold text-gray-600">2</span>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">JA</div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900">John Anderson</p>
                                    <p className="text-xs text-gray-500">98% attendance</p>
                                </div>
                                <FaMedal className="text-gray-400" />
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-bold text-orange-600">3</span>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">DM</div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900">David Martinez</p>
                                    <p className="text-xs text-gray-500">97% attendance</p>
                                </div>
                                <FaAward className="text-orange-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activities</h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <FaRightToBracket className="text-green-600 text-sm" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900">Lisa Brown checked in</p>
                                    <p className="text-xs text-gray-500">2 minutes ago</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <FaRightFromBracket className="text-blue-600 text-sm" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900">Emily Johnson checked out</p>
                                    <p className="text-xs text-gray-500">15 minutes ago</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <FaCalendarXmark className="text-purple-600 text-sm" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900">Michael Chen on leave</p>
                                    <p className="text-xs text-gray-500">Today</p>
                                </div>
                            </div>
                        </div>
                    </div> */}
                </div>
            </div>
        </div>
    )
}

export default AttendanceDashboard
