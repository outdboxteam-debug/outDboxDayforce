import React from 'react'
import { FaUsers, FaUserCheck, FaUserTimes, FaCalendarMinus, FaCalendar } from 'react-icons/fa'

const LeaveStats = ({ stats }) => {
    let cards = []
    console.log(stats)
    if (stats.isAdmin) {
        cards = [
            {
                title: 'Total Leave Requests',
                value: stats?.TotalLeavesRequests || 0,
                icon: <FaUsers />,
                color: 'bg-blue-100 text-blue-600',
                borderColor: 'border-blue-200'
            },
            {
                title: 'Approved Requests',
                value: stats?.approveRequests || 0,
                icon: <FaUserCheck />,
                color: 'bg-green-100 text-green-600',
                borderColor: 'border-green-200'
            },
            {
                title: 'Pending Requests',
                value: stats?.pendingRequests || 0,
                icon: <FaUserTimes />,
                color: 'bg-red-100 text-red-600',
                borderColor: 'border-red-200'
            },
            {
                title: 'Today Leave Requests',
                value: stats?.todayLeaveRequests || 0,
                icon: <FaCalendar />,
                color: 'bg-orange-100 text-orange-600',
                borderColor: 'border-orange-200'
            },
            {
                title: 'Unpaid Leave Taken',
                value: stats?.unpaidLeavesTaken || 0,
                icon: <FaCalendarMinus />,
                color: 'bg-red-100 text-red-600',
                borderColor: 'border-red-200'
            },
            {
                title: 'Optional Leave Taken',
                value: stats?.optionalLeavesTaken || 0,
                icon: <FaCalendarMinus />,
                color: 'bg-teal-100 text-teal-600',
                borderColor: 'border-teal-200'
            }
        ]
    } else {
        cards = [
            {
                title: 'Total Leave Taken',
                value: stats?.leaveTaken || 0,
                icon: <FaCalendarMinus />,
                color: 'bg-blue-100 text-blue-600',
                borderColor: 'border-blue-200'
            },
            {
                title: 'Paid Leave Taken',
                value: stats?.paidLeaveTaken || 0,
                icon: <FaCalendarMinus />,
                color: 'bg-purple-100 text-purple-600',
                borderColor: 'border-purple-200'
            },
            {
                title: 'Remaining Leave',
                value: stats?.remainingLeave || 0,
                icon: <FaUserCheck />,
                color: 'bg-green-100 text-green-600',
                borderColor: 'border-green-200'
            },
            {
                title: 'Pending Requests',
                value: stats?.pendingRequests || 0,
                icon: <FaUserTimes />,
                color: 'bg-yellow-100 text-yellow-600',
                borderColor: 'border-yellow-200'
            },
            {
                title: 'Total Paid Leave (Yearly)',
                value: stats?.totalLeave || 15,
                icon: <FaCalendarMinus />,
                color: 'bg-orange-100 text-orange-600',
                borderColor: 'border-orange-200'
            },
            {
                title: 'Unpaid Leave Taken',
                value: stats?.unpaidLeavesTaken || 0,
                icon: <FaCalendarMinus />,
                color: 'bg-red-100 text-red-600',
                borderColor: 'border-red-200'
            },
            {
                title: 'Optional Leave Taken',
                value: stats?.optionalLeavesTaken || 0,
                icon: <FaCalendarMinus />,
                color: 'bg-teal-100 text-teal-600',
                borderColor: 'border-teal-200'
            }
        ]
    }

    return (
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 ${stats.isAdmin ? 'lg:grid-cols-3 xl:grid-cols-6' : 'lg:grid-cols-4 xl:grid-cols-7'} gap-4 md:gap-6 mb-6`}>
            {cards.map((card, index) => (
                <div key={index} className={`bg-white rounded-xl shadow-sm border ${card.borderColor} p-4 md:p-6 transition-transform hover:-translate-y-1`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl ${card.color}`}>
                            {card.icon}
                        </div>
                    </div>
                    <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{card.value}</h3>
                    <p className="text-sm text-gray-600">{card.title}</p>
                </div>
            ))}
        </div>
    )
}

export default LeaveStats
