import { useState, useEffect, useMemo } from 'react'
import { FaPaperPlane, FaTimes } from 'react-icons/fa'
import { GetAllUsers } from '../../Api/User'
import { get_all_holiday } from '../../Api/HolidaysApi'

const parseDateInput = (dateString) => {
    if (!dateString) return null
    const [year, month, day] = dateString.split('-').map(Number)
    if (!year || !month || !day) return null

    const date = new Date(year, month - 1, day)
    if (Number.isNaN(date.getTime())) return null

    return date
}

const formatDateKey = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

const getHolidayDateKey = (dateValue) => {
    if (!dateValue) return ''

    if (typeof dateValue === 'string') {
        const dateOnly = dateValue.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
        if (dateOnly) return dateOnly
    }

    const parsedDate = new Date(dateValue)
    return Number.isNaN(parsedDate.getTime()) ? '' : formatDateKey(parsedDate)
}

const buildHolidayMap = (holidayGroups = []) => {
    const holidays = holidayGroups.flatMap(group => Array.isArray(group?.holidays) ? group.holidays : [group])

    return holidays.reduce((map, holiday) => {
        const dateKey = getHolidayDateKey(holiday?.date)
        if (dateKey) {
            map.set(dateKey, holiday)
        }
        return map
    }, new Map())
}

const getLeaveDateBreakdown = (startDate, endDate, isHalfDay, holidaysByDate, leaveType = '') => {
    const start = parseDateInput(startDate)
    const end = parseDateInput(endDate)
    if (!start || !end || start > end) return []

    const isFloatingLeave = leaveType === 'Floating/Optional Leave' || leaveType === 'Optional' || leaveType === 'Floating'
    const dates = []
    const lastDate = isHalfDay ? start : end
    const current = new Date(start)

    while (current <= lastDate) {
        const dateKey = formatDateKey(current)
        const holiday = holidaysByDate.get(dateKey)
        const isSunday = current.getDay() === 0
        const isMandatoryHoliday = Boolean(holiday && (holiday.type?.toLowerCase() === 'mandatory' || holiday.type?.toLowerCase() === 'public'))
        const isOptionalHoliday = Boolean(holiday && (holiday.type?.toLowerCase() === 'optional' || holiday.type?.toLowerCase() === 'floating'))

        let countsAsLeave = false
        let skipReason = ''

        if (isSunday) {
            countsAsLeave = false
            skipReason = 'Sunday'
        } else if (isFloatingLeave) {
            // For Floating/Optional Leave:
            // Employees can apply for Floating/Optional leave on optional holidays or regular working days.
            // Only Mandatory holidays (where company is officially closed) or Sundays are skipped.
            if (isMandatoryHoliday) {
                countsAsLeave = false
                skipReason = holiday.name ? `${holiday.name} (Mandatory Holiday)` : 'Mandatory Holiday'
            } else {
                countsAsLeave = true
            }
        } else {
            // For standard leave types (Medical, Sick, Paid, Unpaid):
            // Mandatory holidays are skipped. Optional holidays count as leave since office is open.
            if (isMandatoryHoliday) {
                countsAsLeave = false
                skipReason = holiday.name || 'Mandatory Holiday'
            } else if (isOptionalHoliday) {
                // Optional holiday is a working day unless taken off as leave
                countsAsLeave = true
            } else if (holiday && !holiday.type) {
                // Untyped holiday treated as standard holiday skip
                countsAsLeave = false
                skipReason = holiday.name || 'Holiday'
            } else {
                countsAsLeave = true
            }
        }

        dates.push({
            dateKey,
            day: current.getDate(),
            month: current.toLocaleString('default', { month: 'short' }),
            weekday: current.toLocaleDateString('default', { weekday: 'short' }),
            countsAsLeave,
            skipReason,
            holidayName: holiday?.name,
            holidayType: holiday?.type
        })

        current.setDate(current.getDate() + 1)
    }

    return dates
}

const LeaveRequestForm = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        employeeName: '',
        email: '',
        type: 'Medical',
        startDate: '',
        endDate: '',
        isHalfDay: false,
        halfDaySession: 'Morning', // 'Morning' or 'Afternoon'
        reason: '',
        status: 'Pending'
    })
    const [errors, setErrors] = useState({})
    const [isAdmin, setIsAdmin] = useState(false)
    const [usersList, setUsersList] = useState([])
    const [holidays, setHolidays] = useState([])

    useEffect(() => {
        // Pre-fill user data from localStorage
        const userData = JSON.parse(window.localStorage.getItem("userData"))
        if (userData) {
            setIsAdmin(userData.isAdmin === true)
            setFormData(prev => ({
                ...prev,
                employeeName: userData.userName || '',
                email: userData.email || '',
                employeeId: userData.employeeId || userData._id || '', // Adjust based on actual user object structure
                status: userData.isAdmin ? 'Approved' : 'Pending'
            }))
            
            if (userData.isAdmin) {
                fetchUsers()
            }
        }
    }, [])

    useEffect(() => {
        const fetchHolidays = async () => {
            const response = await get_all_holiday()
            setHolidays(response?.data || [])
        }

        fetchHolidays()
    }, [])

    const fetchUsers = async () => {
        const res = await GetAllUsers();
        if (res && res.users) {
            setUsersList(res.users);
        }
    }

    const holidaysByDate = useMemo(() => buildHolidayMap(holidays), [holidays])
    
    // Extract optional / floating holidays from calendar to allow easy quick selection
    const optionalHolidaysList = useMemo(() => {
        const flatHolidays = holidays.flatMap(group => Array.isArray(group?.holidays) ? group.holidays : [group])
        return flatHolidays.filter(h => h && h.date && (h.type?.toLowerCase() === 'optional' || h.type?.toLowerCase() === 'floating' || h.type?.toLowerCase() !== 'mandatory'))
    }, [holidays])

    const dateBreakdown = useMemo(
        () => getLeaveDateBreakdown(formData.startDate, formData.endDate, formData.isHalfDay, holidaysByDate, formData.type),
        [formData.startDate, formData.endDate, formData.isHalfDay, holidaysByDate, formData.type]
    )
    const selectedLeaveDays = dateBreakdown.filter(day => day.countsAsLeave)
    const skippedLeaveDays = dateBreakdown.filter(day => !day.countsAsLeave)
    const duration = formData.isHalfDay ? (selectedLeaveDays.length > 0 ? 0.5 : 0) : selectedLeaveDays.length

    const handleOptionalHolidaySelect = (e) => {
        const selectedDate = e.target.value
        if (!selectedDate) return

        const holiday = optionalHolidaysList.find(h => getHolidayDateKey(h.date) === selectedDate)
        setFormData(prev => ({
            ...prev,
            startDate: selectedDate,
            endDate: prev.isHalfDay ? selectedDate : selectedDate,
            reason: prev.reason ? prev.reason : (holiday?.name ? `Floating Holiday: ${holiday.name}` : prev.reason)
        }))

        if (errors.startDate || errors.endDate) {
            setErrors(prev => ({ ...prev, startDate: '', endDate: '' }))
        }
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        if (name === 'selectedUser') {
            const selected = usersList.find(u => u.email === value);
            if (selected) {
                setFormData(prev => ({
                    ...prev,
                    employeeName: selected.userName,
                    email: selected.email
                }))
            }
            return;
        }

        setFormData(prev => {
            const newData = { ...prev, [name]: type === 'checkbox' ? checked : value }

            // If switching to half-day, force end date to equal start date
            if (name === 'isHalfDay' && checked) {
                newData.endDate = newData.startDate
            }

            // If start date changes and it's half-day, sync end date
            if (name === 'startDate' && newData.isHalfDay) {
                newData.endDate = value
            }

            return newData
        })

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        const newErrors = {}
        if (!formData.email) newErrors.email = "Employee must be selected"
        if (!formData.startDate) newErrors.startDate = "Start date is required"
        if (!formData.endDate) newErrors.endDate = "End date is required"
        const start = parseDateInput(formData.startDate)
        const end = parseDateInput(formData.endDate)
        if (start && end && end < start) {
            newErrors.endDate = "End date cannot be before start date"
        }
        if (start && end && end >= start && duration === 0) {
            newErrors.startDate = formData.isHalfDay
                ? "Half-day leave cannot be applied on a mandatory holiday or Sunday"
                : "Selected range has no working leave days"
        }
        if (!formData.reason.trim()) newErrors.reason = "Reason is required"
        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return

        onSubmit({ ...formData, days: duration })
    }

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">{isAdmin ? 'Mark Leave' : 'New Leave Request'}</h3>
                <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
                    <FaTimes />
                </button>
            </div>

            <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800 flex items-start gap-2">
                <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"></path>
                </svg>
                <p><strong>Note:</strong> Employees are eligible for a maximum of 2 paid leaves per month. Applying for more than 2 leaves will result in a loss of pay.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {isAdmin ? (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Employee</label>
                        <select
                            name="selectedUser"
                            value={formData.email}
                            onChange={handleChange}
                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                        >
                            <option value="" disabled>Select an employee</option>
                            {usersList.map(user => (
                                <option key={user.email} value={user.email}>
                                    {user.userName} ({user.email})
                                </option>
                            ))}
                        </select>
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Employee Name</label>
                            <input
                                type="text"
                                name="employeeName"
                                value={formData.employeeName}
                                readOnly
                                className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-500 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                readOnly
                                className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-500 cursor-not-allowed"
                            />
                        </div>
                    </div>
                )}

                <div className={isAdmin ? "grid grid-cols-2 gap-4" : ""}>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="Medical">Medical Leave</option>
                            <option value="Sick">Sick Leave</option>
                            <option value="Paid">Paid Leave</option>
                            <option value="Unpaid">Unpaid Leave</option>
                            <option value="Floating/Optional Leave">Floating/Optional Leave</option>
                        </select>
                    </div>
                    {isAdmin && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="Approved">Approved</option>
                                <option value="Pending">Pending</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>
                    )}
                </div>

                {formData.type === 'Floating/Optional Leave' && optionalHolidaysList.length > 0 && (
                    <div className="bg-teal-50 border border-teal-200 rounded-lg p-3">
                        <label className="block text-xs font-semibold uppercase text-teal-800 mb-1">
                            Quick Select Optional Holiday (Optional)
                        </label>
                        <select
                            onChange={handleOptionalHolidaySelect}
                            value={optionalHolidaysList.some(h => getHolidayDateKey(h.date) === formData.startDate) ? formData.startDate : ''}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-teal-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 text-teal-900"
                        >
                            <option value="">-- Choose from upcoming optional holidays or pick dates below --</option>
                            {optionalHolidaysList.map((h, idx) => {
                                const dKey = getHolidayDateKey(h.date)
                                const hDate = parseDateInput(dKey)
                                const formatted = hDate ? `${hDate.getDate()} ${hDate.toLocaleString('default', { month: 'short' })}` : dKey
                                return (
                                    <option key={idx} value={dKey}>
                                        {h.name} ({formatted})
                                    </option>
                                )
                            })}
                        </select>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                        <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            required
                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.startDate ? 'border-red-500' : 'border-gray-300'}`}
                        />
                        {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                        <input
                            type="date"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            required
                            min={formData.startDate}
                            disabled={formData.isHalfDay}
                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.endDate ? 'border-red-500' : 'border-gray-300'} ${formData.isHalfDay ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                        />
                        {errors.endDate && <p className="text-red-500 text-xs mt-1">{errors.endDate}</p>}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="isHalfDay"
                        name="isHalfDay"
                        checked={formData.isHalfDay}
                        onChange={handleChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="isHalfDay" className="text-sm text-gray-700">Apply for Half Day</label>
                </div>

                {formData.isHalfDay && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Session</label>
                        <select
                            name="halfDaySession"
                            value={formData.halfDaySession}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="Morning">Morning (AM)</option>
                            <option value="Afternoon">Afternoon (PM)</option>
                        </select>
                    </div>
                )}

                {dateBreakdown.length > 0 && (
                    <div className="border border-gray-200 rounded-lg p-3 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">Total Duration:</span>
                            <span className="text-lg font-bold text-blue-900">{duration} Day{duration > 1 ? 's' : ''}</span>
                        </div>

                        {selectedLeaveDays.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-500 mb-2">Leave dates counted</p>
                                <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-1">
                                    {selectedLeaveDays.map(day => (
                                        <span key={day.dateKey} className="inline-flex items-center gap-1 rounded-md bg-green-50 border border-green-200 px-2 py-1 text-xs font-medium text-green-700">
                                            {day.day} {day.month}
                                            <span className="text-green-500">({day.weekday})</span>
                                            {day.holidayName && (
                                                <span className="text-teal-700 font-semibold">• {day.holidayName}</span>
                                            )}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {skippedLeaveDays.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-500 mb-2">Skipped dates</p>
                                <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-1">
                                    {skippedLeaveDays.map(day => (
                                        <span key={day.dateKey} className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-1 text-xs font-medium text-amber-700">
                                            {day.day} {day.month}
                                            <span className="text-amber-600">({day.skipReason})</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {duration === 0 && (
                            <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                                Please choose at least one working day. Mandatory holidays and Sundays are not counted as leave.
                            </p>
                        )}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                    <textarea
                        name="reason"
                        value={formData.reason}
                        onChange={handleChange}
                        required
                        rows="3"
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${errors.reason ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="Please provide a reason for your leave..."
                    ></textarea>
                    {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason}</p>}
                </div>

                <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                        <FaPaperPlane />
                        {isAdmin ? 'Mark Leave' : 'Submit Request'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default LeaveRequestForm
