
import React, { useState } from 'react'
import {
    FaMagnifyingGlass, FaCalendar, FaFilter, FaBuilding, FaArrowsRotate, FaDownload, FaSort,
    FaChevronLeft, FaChevronRight, FaChevronDown, FaEye, FaPen, FaEllipsisVertical,
    FaClock, FaUsers, FaTrash
} from 'react-icons/fa6'
import { FaCircleCheck } from 'react-icons/fa6' // Ensure explicit import if needed
import TableSkeleton from '../../Pages/LoadingPage/Skeleton/TableSkeleton'
import { calculateTimeDifference } from '../../Api/api'
import { Tooltip as ReactTooltip } from 'react-tooltip'
import DateRangeFilter from '../Common/DateRangeFilter'
import { useTimeZone } from '../../Contexts/TimeZoneContext'
import { updateAttendanceAdmin, deleteAttendanceAdmin, bulkDeleteAttendanceAdmin } from '../../Api/Attendance'
import { toast } from 'react-hot-toast'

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
    const userData = JSON.parse(window.localStorage.getItem('userData') || '{}')
    const isAdmin = Boolean(userData?.isAdmin)

    const [selectedIds, setSelectedIds] = useState([])
    const [editingRecord, setEditingRecord] = useState(null)
    const [editForm, setEditForm] = useState({ Date: '', status: 'Present' })

    const visibleRows = attendanceData?.attendance || []
    const visibleIds = visibleRows.map((r) => r.id).filter(Boolean)
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id))

    const toggleSelectAll = () => {
        if (allSelected) {
            setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)))
        } else {
            setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])))
        }
    }

    const toggleSelectRow = (id) => {
        if (!id) return
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    }

    const handleDeleteOne = async (id) => {
        if (!id || !window.confirm('Delete this attendance record?')) return
        try {
            await deleteAttendanceAdmin(id)
            toast.success('Attendance deleted')
            setSelectedIds((prev) => prev.filter((x) => x !== id))
            handleRefresh()
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to delete attendance')
        }
    }

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return
        if (!window.confirm(`Delete ${selectedIds.length} selected attendance record(s)?`)) return
        try {
            await bulkDeleteAttendanceAdmin(selectedIds)
            toast.success(`Deleted ${selectedIds.length} record(s)`)
            setSelectedIds([])
            handleRefresh()
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to delete selected records')
        }
    }

    const openEditModal = (record) => {
        setEditingRecord(record)
        setEditForm({
            Date: record.Date || '',
            status: record.status || (record.checkIN ? 'Present' : 'Absent'),
        })
    }

    const handleSaveEdit = async (e) => {
        e.preventDefault()
        if (!editingRecord?.id) return
        try {
            await updateAttendanceAdmin(editingRecord.id, editForm)
            toast.success('Attendance updated')
            setEditingRecord(null)
            handleRefresh()
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to update attendance')
        }
    }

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
                        {isAdmin && selectedIds.length > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all">
                                <FaTrash />
                                <span>Delete Selected ({selectedIds.length})</span>
                            </button>
                        )}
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
                                {isAdmin && (
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={toggleSelectAll}
                                            title="Select All"
                                            className="w-4 h-4 text-blue-600 rounded border-gray-300 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                        />
                                    </th>
                                )}
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Employee</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Check In ({timeZoneAbbr})</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Check Out ({timeZoneAbbr})</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Total Hours</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                {isAdmin && (
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-200 dark:divide-slate-800">
                            {attendanceData.attendance.map((record, idx) => (
                                <tr key={record.id || idx} className="hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-all">
                                    {isAdmin && (
                                        <td className="px-6 py-4">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(record.id)}
                                                onChange={() => toggleSelectRow(record.id)}
                                                className="w-4 h-4 text-blue-600 rounded border-gray-300 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                            />
                                        </td>
                                    )}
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
                                            {record.status || (record.checkIN ? 'Present' : 'Absent')}
                                        </span>
                                    </td>
                                    {isAdmin && (
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(record)}
                                                    className="p-2 rounded-lg text-blue-400 hover:bg-blue-950/40 transition-all"
                                                    title="Edit Attendance"
                                                >
                                                    <FaPen className="text-xs" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteOne(record.id)}
                                                    className="p-2 rounded-lg text-red-400 hover:bg-red-950/40 transition-all"
                                                    title="Delete Attendance"
                                                >
                                                    <FaTrash className="text-xs" />
                                                </button>
                                            </div>
                                        </td>
                                    )}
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
            {/* Admin Edit Attendance Modal */}
            {isAdmin && editingRecord && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <form onSubmit={handleSaveEdit} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 w-full max-w-md space-y-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Attendance Record</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Date (YYYY-MM-DD)</label>
                            <input
                                type="date"
                                value={editForm.Date}
                                onChange={(e) => setEditForm({ ...editForm, Date: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg text-sm"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                            <select
                                value={editForm.status}
                                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg text-sm"
                            >
                                <option value="Present">Present</option>
                                <option value="Absent">Absent</option>
                                <option value="Late">Late</option>
                                <option value="Half Day">Half Day</option>
                            </select>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setEditingRecord(null)} className="px-4 py-2 border rounded-lg text-sm">
                                Cancel
                            </button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">
                                Save
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}

export default AttendanceTable
