import React from 'react'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts'

const LeaveAnalytics = ({ analytics, role }) => {

    const getLeaveTypeColor = (monthName) => {
        if (!monthName) return '#04383f'

        switch (monthName.toLowerCase()) {
            case 'jan':
                return '#c7b632'
            case 'feb':
                return '#c7b632'
            case 'mar':
                return '#34757c'
            case 'apr':
                return '#9CA3AF' // Gray
            case 'may':
                return '#04383f'
            case 'jun':
                return '#6ea0a5'
            case 'jul':
                return '#a59429'
            case 'aug':
                return '#d1c54a'
            case 'sep':
                return '#7d701e'
            case 'oct':
                return '#032d33'
            case 'nov':
                return '#04383f'
            case 'dec':
                return '#99c1c3'
            default:
                return '#04383f'
        }
    }

    console.log(analytics)

    if (analytics.leaveComposition?.length === 0) {
        return (
            <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm mb-6 flex flex-col items-center justify-center min-h-[300px] text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                    </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">No Analytics Data Available</h3>
                <p className="text-gray-500">There are no leave records to display analytics for currently.</p>
            </div>
        )
    } return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Leave Trends Chart */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm min-h-[350px]">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Leave Statistics (Trends)</h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics?.leaveTrends || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis type="number" domain={role === "Admin" ? [0, 20] : [0, 10]} />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                cursor={{ fill: '#F3F4F6' }}
                            />
                            <Bar dataKey="leaves" radius={[4, 4, 0, 0]} barSize={40}>
                                {analytics?.leaveTrends?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={getLeaveTypeColor(entry.name)} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Leave Composition Chart */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm min-h-[350px]">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Leave Composition</h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={analytics?.leaveComposition || []}
                                innerRadius={80}
                                outerRadius={110}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {analytics?.leaveComposition?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend
                                verticalAlign="bottom"
                                iconType="circle"
                                layout="horizontal"
                                wrapperStyle={{ paddingTop: '20px' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    )
}

export default LeaveAnalytics
