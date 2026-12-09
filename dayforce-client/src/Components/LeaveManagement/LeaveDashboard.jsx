import React, { useState, useEffect } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import LeaveStats from './LeaveStats'
import LeaveAnalytics from './LeaveAnalytics'
import LeaveRequestsTable from './LeaveRequestsTable'
import HolidayCalendarCard from './HolidayCalendarCard'
import LeaveRequestForm from './LeaveRequestForm'
import DateRangeFilter from '../Common/DateRangeFilter'
import { getLeaveStats, getLeaveAnalytics, getLeaveRequests, updateLeaveStatus, submitLeaveRequest } from '../../Api/LeaveApi'
import { GetAllUsers } from '../../Api/User'

const LeaveDashboard = () => {
    const [stats, setStats] = useState(null)
    const [analytics, setAnalytics] = useState(null)
    const [requests, setRequests] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' })
    const [selectedEmployee, setSelectedEmployee] = useState('')
    const [users, setUsers] = useState([])

    const userData = JSON.parse(window.localStorage.getItem("userData"))
    const role = userData?.isAdmin === true ? 'Admin' : 'Employee'

    useEffect(() => {
        fetchData()
    }, [dateRange, selectedEmployee])

    useEffect(() => {
        if (role === 'Admin') {
            const fetchUsers = async () => {
                const res = await GetAllUsers();
                if (res && res.users) {
                    setUsers(res.users);
                }
            }
            fetchUsers();
        }
    }, [role])

    const fetchData = async () => {
        setLoading(true)
        try {

            const [statsData, analyticsData, requestsData] = await Promise.all([
                getLeaveStats(role, selectedEmployee),
                getLeaveAnalytics(role, selectedEmployee),
                getLeaveRequests(role, dateRange.startDate, dateRange.endDate, selectedEmployee)
            ])

            setStats(statsData)
            setAnalytics(analyticsData)
            setRequests(requestsData)
        } catch (error) {
            console.error("Error fetching leave data:", error)
            toast.error("Failed to load leave data")
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateStatus = async (id, status) => {
        try {
            await updateLeaveStatus(id, status)
            toast.success(`Leave request ${status.toLowerCase()} successfully`)
            // Refresh data or update local state
            setRequests(prev => prev.map(req =>
                (req._id === id || req.id === id) ? { ...req, status: status } : req
            ))

            // Optionally update stats locally if needed
        } catch (error) {
            console.error("Error updating status:", error)
            toast.error("Failed to update status")
        }
    }

    const handleSubmitRequest = async (formData) => {
        try {
            const res = await submitLeaveRequest(formData)
            toast.success(res.message)
            setShowForm(false)
            // Add new request to list (optimistic update)
            const newRequest = {
                id: requests.length + 1, // temporary ID
                ...formData,
                status: formData.status || 'Pending'
            }
            setRequests(prev => [newRequest, ...prev])
            fetchData() // Refresh fully to update stats
        } catch (error) {
            console.error("Error submitting request:", error)
            toast.error("Failed to submit leave request")
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-[Inter]">
            <Toaster />
            <div className="mb-6 md:mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Leave Management Dashboard</h1>
                    <p className="text-gray-600 mt-1">Manage employee leave requests, view statistics, and track trends.</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md"
                >
                    {role === 'Admin' ? '+ Mark Leave' : '+ New Leave Request'}
                </button>
            </div>

            <div className="mb-6 flex flex-col md:flex-row justify-end items-center gap-4">
                {role === 'Admin' && (
                    <div className="w-full md:w-64">
                        <select
                            value={selectedEmployee}
                            onChange={(e) => setSelectedEmployee(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">All Employees (Overall Stats)</option>
                            {users.map(user => (
                                <option key={user.email} value={user.email}>
                                    {user.userName} ({user.email})
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                <DateRangeFilter onFilterChange={(range) => setDateRange(range)} />
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-transparent  backdrop-blur-sm bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <LeaveRequestForm
                        onSubmit={handleSubmitRequest}
                        onCancel={() => setShowForm(false)}
                    />
                </div>
            )}

            <LeaveStats stats={stats} />
            <LeaveAnalytics analytics={analytics} />
            <HolidayCalendarCard role={role} />
            <LeaveRequestsTable requests={requests} onUpdateStatus={handleUpdateStatus} role={role} />
        </div>
    )
}

export default LeaveDashboard
