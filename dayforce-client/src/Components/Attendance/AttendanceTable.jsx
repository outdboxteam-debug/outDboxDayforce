
import React, { useState } from 'react'
import {
    FaMagnifyingGlass, FaCalendar, FaFilter, FaBuilding, FaArrowsRotate, FaDownload, FaSort,
    FaChevronLeft, FaChevronRight, FaChevronDown, FaEye, FaPen, FaEllipsisVertical,
    FaClock, FaUsers
} from 'react-icons/fa6'
import { FaCircleCheck } from 'react-icons/fa6' // Ensure explicit import if needed
import TableSkeleton from '../../Pages/LoadingPage/Skeleton/TableSkeleton'
import { calculateTimeDifference } from '../../Api/api'
import { Tooltip as ReactTooltip } from 'react-tooltip'
import DateRangeFilter from '../Common/DateRangeFilter'
import { useTimeZone } from '../../Contexts/TimeZoneContext'

const AttendanceTable = ({
    attendanceData,
    currentPage,
    setCurrentPage,
    filterAttendance,
    setFilterAttendance,
    loading,
    handleRefresh
}) => {

    // Derived state
    const { timeZoneAbbr, formatAttendanceTime, formatRecordDate } = useTimeZone()
    const totalPages = Math.ceil((attendanceData?.total_attendance || 0) / 10) || 1
    const totalRecords = attendanceData?.total_attendance || 0

    // Handlers
    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1)
        }
    }

    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1)
        }
    }

    const handleFilterChange = (e) => {
        const { name, value } = e.target
        setFilterAttendance({ ...filterAttendance, [name]: value })
    }

    const handleDateRangeChange = (range) => {
        setFilterAttendance({
            ...filterAttendance,
            startDate: range.startDate,
            endDate: range.endDate,
            dateRangeType: range.value
        })
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
            {/* Filters Section (Matching TaskTable layout) */}
            <div className="px-6 py-5 border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3 flex-wrap">
                        {/* Search */}
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaMagnifyingGlass className="text-gray-400 text-sm" />
                            </div>
                            <input
                                type="text"
                                name="search"
                                placeholder="Search by email..."
                                className="w-full sm:w-80 pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                value={filterAttendance.search}
                                onChange={handleFilterChange}
                            />
                        </div>

                        {/* Date Filter */}
                        <DateRangeFilter 
                            onFilterChange={handleDateRangeChange} 
                            initialStartDate={filterAttendance.startDate}
                            initialEndDate={filterAttendance.endDate}
                            initialRangeType={filterAttendance.dateRangeType}
                        />

                        {/* Status Filter Placeholder - could be added if API supported it in the filter object passed */}
                        {/* 
                         <div className="relative">
                            <select ... > ... </select> 
                         </div>
                        */}
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleRefresh}
                            className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 dark:border-slate-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all">
                            <FaArrowsRotate className={loading ? "animate-spin" : ""} />
                            <span>Refresh</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Table Section */}
            <div className="relative min-h-[300px]">
                {loading && !attendanceData?.attendance?.length ? (
                    <div className="p-8">
                        <TableSkeleton column={[
                            { Header: "Employee" }, { Header: "Date" }, { Header: "Check In" },
                            { Header: "Check Out" }, { Header: "Total Hours" }, { Header: "Status" }
                        ]} len={8} />
                    </div>
                ) : !attendanceData?.attendance || attendanceData.attendance.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                        <p className="text-lg">🙁❌ No attendance records found... ❌</p>
                    </div>
                ) : (
                    <div className="relative overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] min-h-[300px]">
                        {loading && (
                            <div className="absolute inset-0 bg-white/40 dark:bg-slate-950/40 backdrop-blur-[1px] z-10 flex items-center justify-center animate-in fade-in duration-200">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                                    <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Refreshing...</span>
                                </div>
                            </div>
                        )}
                        <table className="w-full text-left border-collapse whitespace-nowrap">
                        <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-800 shadow-sm">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                                    <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-gray-300 dark:border-slate-700 focus:ring-2 focus:ring-blue-500" />
                                </th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Employee</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Check In ({timeZoneAbbr})</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Check Out ({timeZoneAbbr})</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Total Hours</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-200 dark:divide-slate-800">
                            {attendanceData.attendance.map((record, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-all">
                                    <td className="px-6 py-4">
                                        <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-gray-300 dark:border-slate-700 focus:ring-2 focus:ring-blue-500" />
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold border-2 border-white dark:border-slate-900 shadow-sm flex-shrink-0">
                                                {record.userdetails?.email?.[0]?.toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white text-sm">{record.userdetails?.email}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{record.userdetails?.name || 'Employee'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-sm text-gray-900 dark:text-gray-300">
                                            <FaCalendar className="text-gray-400" />
                                            <span>{formatRecordDate(record.Date)}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {record.checkIN ? (
                                            <div className="flex items-center gap-2">
                                                <FaClock className="text-green-600 text-xs" />
                                                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                    {formatAttendanceTime(record.checkIN, record.Date)}
                                                </span>
                                            </div>
                                        ) : <span className="text-gray-400 text-sm">-</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        {record.checkout ? (
                                            <div className="flex items-center gap-2">
                                                <FaClock className="text-blue-600 text-xs" />
                                                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                    {formatAttendanceTime(record.checkout, record.Date)}
                                                </span>
                                            </div>
                                        ) : <span className="text-gray-400 text-sm">-</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                                            {record.checkIN && record.checkout ? calculateTimeDifference(record.checkIN, record.checkout) : '-'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${record.checkIN ? 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                                            }`}>
                                            <FaCircleCheck className="text-[10px]" />
                                            {record.checkIN ? 'Present' : 'Absent'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                )}
            </div>

            {/* Pagination Section (Matching TaskTable) */}
            <div className="px-6 py-4 border-t border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50 dark:bg-slate-800/40">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>Showing {(currentPage - 1) * 10 + 1} - {Math.min(currentPage * 10, totalRecords)} of {totalRecords} results</span>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handlePrevious}
                        disabled={currentPage === 1}
                        className="p-2 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-600 dark:text-gray-450 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <FaChevronLeft className="text-xs" />
                    </button>

                    <div className="flex items-center gap-1">
                        {(() => {
                            const pages = [];
                            const maxVisible = 5;
                            let startPage = Math.max(1, currentPage - 2);
                            let endPage = Math.min(totalPages, startPage + maxVisible - 1);

                            if (endPage - startPage < maxVisible - 1) {
                                startPage = Math.max(1, endPage - maxVisible + 1);
                            }

                            if (startPage > 1) {
                                pages.push(
                                    <button key={1} onClick={() => setCurrentPage(1)} className="px-3 py-1.5 border border-gray-300 dark:border-slate-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 transition-all">1</button>
                                );
                                if (startPage > 2) pages.push(<span key="start-ellipsis" className="px-1 text-gray-500">...</span>);
                            }

                            for (let i = startPage; i <= endPage; i++) {
                                pages.push(
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i)}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${currentPage === i
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : 'border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700'
                                            }`}
                                    >
                                        {i}
                                    </button>
                                );
                            }

                            if (endPage < totalPages) {
                                if (endPage < totalPages - 1) pages.push(<span key="end-ellipsis" className="px-1 text-gray-500">...</span>);
                                pages.push(
                                    <button key={totalPages} onClick={() => setCurrentPage(totalPages)} className="px-3 py-1.5 border border-gray-300 dark:border-slate-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 transition-all">{totalPages}</button>
                                );
                            }
                            return pages;
                        })()}
                    </div>

                    <button
                        onClick={handleNext}
                        disabled={currentPage >= totalPages}
                        className="p-2 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-600 dark:text-gray-450 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <FaChevronRight className="text-xs" />
                    </button>

                    <div className="flex items-center gap-2 ml-2 border-l pl-4 border-gray-300 dark:border-slate-700">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Go to:</span>
                        <input
                            type="number"
                            min="1"
                            max={totalPages}
                            className="w-16 px-2 py-1.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const val = parseInt(e.target.value);
                                    if (val >= 1 && val <= totalPages) {
                                        setCurrentPage(val);
                                        e.target.value = '';
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AttendanceTable
