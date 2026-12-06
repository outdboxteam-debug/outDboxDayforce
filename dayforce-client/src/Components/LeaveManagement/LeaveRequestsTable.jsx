import React, { useState } from 'react'
import { FaCheck, FaTimes, FaSearch, FaFilter, FaCalendar, FaUser, FaClock, FaCalendarDay, FaEye, FaInfoCircle } from 'react-icons/fa'

const LeaveRequestsTable = ({ requests, onUpdateStatus, role = "Admin" }) => {
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')
    const [selectedRequest, setSelectedRequest] = useState(null)
    console.log(role)
    const getStatusBadge = (status) => {
        const statusConfig = {
            'Approved': { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
            'Rejected': { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
            'Pending': { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500' },
            'default': { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' }
        }

        const config = statusConfig[status] || statusConfig['default']

        return (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
                {status}
            </span>
        )
    }

    const getLeaveTypeColor = (type) => {
        if (!type) return 'bg-purple-50 text-purple-700 ring-1 ring-purple-600/20'

        switch (type.toLowerCase()) {
            case 'medical':
            case 'sick':
                return 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20'
            case 'casual':
                return 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20'
            case 'annual':
            case 'privilege':
                return 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20'
            case 'unpaid':
            case 'lop':
                return 'bg-gray-50 text-gray-700 ring-1 ring-gray-600/20'
            case 'floating/optional leave':
            case 'optional':
            case 'floating':
                return 'bg-teal-50 text-teal-700 ring-1 ring-teal-600/20'
            default:
                return 'bg-purple-50 text-purple-700 ring-1 ring-purple-600/20'
        }
    }

    const filteredRequests = requests?.filter(req => {
        const matchesSearch = req.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.employeeName.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === 'All' || req.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {/* Filters Section */}
            <div className="px-6 py-5 border-b border-gray-200">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <h3 className="text-lg font-bold text-gray-900">Leave Requests</h3>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative flex-grow sm:flex-grow-0">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaSearch className="text-gray-400 text-sm" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search employees..."
                                className="w-full sm:w-64 pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaFilter className="text-gray-400 text-sm" />
                            </div>
                            <select
                                className="pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Status</option>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table Section */}
            <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] min-h-[300px]">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                    <thead className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200 shadow-sm">
                        <tr>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Employee</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Leave Type</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Duration</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Days</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Request Date</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredRequests && filteredRequests.length > 0 ? (
                            filteredRequests.map((req) => (
                                <tr key={req.id} className="hover:bg-gray-50 transition-all">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 text-blue-600 font-bold text-sm">
                                                {req.employeeName.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-gray-900">{req.employeeName}</p>
                                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                                    <FaUser className="text-[10px]" />
                                                    {req.email || req.employeeId}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getLeaveTypeColor(req.type)}`}>
                                            {req.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-900 flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <FaCalendar className="text-gray-400 text-xs" />
                                                <span>{new Date(req.startDate).toLocaleDateString()}</span>
                                            </div>
                                            <div className="text-xs text-gray-500 pl-5">
                                                to {new Date(req.endDate).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5 text-sm text-gray-700 font-medium">
                                            <FaClock className="text-gray-400" />
                                            {req.days} Day{req.days > 1 ? 's' : ''}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {formatDate(req.createdAt)}
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(req.status)}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => setSelectedRequest(req)}
                                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                                                title="View Details"
                                            >
                                                <FaEye />
                                            </button>
                                            {(role === "Admin") && (
                                                <>
                                                    <button
                                                        onClick={() => onUpdateStatus(req.id, 'Approved')}
                                                        className="p-1.5  text-green-600  rounded transition-all"
                                                        title="Approve"
                                                    >
                                                        <FaCheck />
                                                    </button>
                                                    <button
                                                        onClick={() => onUpdateStatus(req.id, 'Rejected')}
                                                        className="p-1.5  text-red-600  rounded transition-all"
                                                        title="Reject"
                                                    >
                                                        <FaTimes />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center justify-center">
                                        <p className="text-lg font-medium">No leave requests found</p>
                                        <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* View Details Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-fadeIn">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaInfoCircle className="text-blue-500" />
                                Leave Request Details
                            </h3>
                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <FaTimes className="text-lg" />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Employee Info */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">Employee Information</h4>
                                    <div className="grid grid-cols-3 gap-2 text-sm">
                                        <span className="text-gray-500 col-span-1">Name:</span>
                                        <span className="font-medium text-gray-900 col-span-2">{selectedRequest.employeeName}</span>

                                        <span className="text-gray-500 col-span-1">Email:</span>
                                        <span className="font-medium text-gray-900 col-span-2 break-all">{selectedRequest.email}</span>

                                    </div>
                                </div>

                                {/* Leave Details */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">Leave Details</h4>
                                    <div className="grid grid-cols-3 gap-2 text-sm">
                                        <span className="text-gray-500 col-span-1">Type:</span>
                                        <span className={`font-medium px-2 py-0.5 rounded-full w-fit col-span-2 ${getLeaveTypeColor(selectedRequest.type)}`}>
                                            {selectedRequest.type}
                                        </span>

                                        <span className="text-gray-500 col-span-1">Duration:</span>
                                        <span className="font-medium text-gray-900 col-span-2">{selectedRequest.days} Day(s)</span>

                                        <span className="text-gray-500 col-span-1">Date Range:</span>
                                        <span className="font-medium text-gray-900 col-span-2">
                                            {new Date(selectedRequest.startDate).toLocaleDateString()} - {new Date(selectedRequest.endDate).toLocaleDateString()}
                                        </span>

                                        {selectedRequest.isHalfDay && (
                                            <>
                                                <span className="text-gray-500 col-span-1">Session:</span>
                                                <span className="font-medium text-gray-900 col-span-2">{selectedRequest.halfDaySession}</span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Status & Timestamps */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">Status & Timeline</h4>
                                    <div className="grid grid-cols-3 gap-2 text-sm">
                                        <span className="text-gray-500 col-span-1">Status:</span>
                                        <div className="col-span-2">{getStatusBadge(selectedRequest.status)}</div>

                                        <span className="text-gray-500 col-span-1">Applied On:</span>
                                        <span className="font-medium text-gray-900 col-span-2">{formatDate(selectedRequest.createdAt)}</span>

                                        <span className="text-gray-500 col-span-1">Last Updated:</span>
                                        <span className="font-medium text-gray-900 col-span-2">{formatDate(selectedRequest.createdAt)}</span>
                                    </div>
                                </div>

                                {/* Request Reason */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">Reason</h4>
                                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 italic">
                                        "{selectedRequest.reason || 'No reason provided'}"
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Close
                            </button>
                            {(role === "Admin") && (
                                <>
                                    <button
                                        onClick={() => { onUpdateStatus(selectedRequest.id, 'Rejected'); setSelectedRequest(null); }}
                                        className="px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => { onUpdateStatus(selectedRequest.id, 'Approved'); setSelectedRequest(null); }}
                                        className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                                    >
                                        Approve Request
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default LeaveRequestsTable
