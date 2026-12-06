import React, { useState, useEffect, useRef } from 'react';
import { FaCalendarAlt, FaChevronDown, FaTimes, FaArrowRight, FaCheck } from 'react-icons/fa';

const DateRangeFilter = ({ onFilterChange, initialStartDate = '', initialEndDate = '', initialRangeType = 'all' }) => {
    const [selectedOption, setSelectedOption] = useState(initialRangeType);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [customRange, setCustomRange] = useState({
        startDate: initialStartDate,
        endDate: initialEndDate
    });
    const [showModal, setShowModal] = useState(false);

    // Initialize selectedOption based on initial props
    useEffect(() => {
        if (initialRangeType) {
            setSelectedOption(initialRangeType);
        }
        if (initialStartDate && initialEndDate && !showModal) {
            setCustomRange({ startDate: initialStartDate, endDate: initialEndDate });
        }
    }, [initialRangeType, initialStartDate, initialEndDate, showModal]);

    const options = [
        { label: 'All Time', value: 'all' },
        { label: 'Last Week', value: 'last_week' },
        { label: 'Last 2 Weeks', value: 'last_2_weeks' },
        { label: 'Last Month', value: 'last_month' },
        { label: 'Last 2 Months', value: 'last_2_months' },
        { label: 'Custom Range', value: 'custom' },
    ];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const calculateDates = (option) => {
        const now = new Date();
        let start = null;
        let end = null;

        const formatLocalDate = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        switch (option) {
            case 'last_week':
                start = formatLocalDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7));
                end = formatLocalDate(new Date());
                break;
            case 'last_2_weeks':
                start = formatLocalDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 14));
                end = formatLocalDate(new Date());
                break;
            case 'last_month': {
                const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                const lastDay = new Date(now.getFullYear(), now.getMonth(), 0);
                start = formatLocalDate(firstDay);
                end = formatLocalDate(lastDay);
                break;
            }
            case 'last_2_months': {
                const firstDay = new Date(now.getFullYear(), now.getMonth() - 2, 1);
                const lastDay = new Date(now.getFullYear(), now.getMonth(), 0);
                start = formatLocalDate(firstDay);
                end = formatLocalDate(lastDay);
                break;
            }
            case 'all':
                start = '';
                end = '';
                break;
            default:
                return null;
        }
        return { startDate: start, endDate: end };
    };

    const handleOptionSelect = (option) => {
        setSelectedOption(option.value);
        setIsOpen(false);
        
        if (option.value === 'custom') {
            setCustomRange({ startDate: '', endDate: '' });
            setShowModal(true);
        } else {
            const dates = calculateDates(option.value);
            onFilterChange({ ...dates, value: option.value });
        }
    };

    const handleCustomDateChange = (e) => {
        const { name, value } = e.target;
        setCustomRange(prev => ({ ...prev, [name]: value }));
    };

    const applyCustomRange = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        if (customRange.startDate && customRange.endDate) {
            onFilterChange({ ...customRange, value: 'custom' });
            setShowModal(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const currentLabel = options.find(o => o.value === selectedOption)?.label || 'All Time';

    return (
        <div className="flex flex-col gap-2 w-full sm:w-auto">
            <div className="relative" ref={dropdownRef}>
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full sm:w-48 flex items-center justify-between pl-4 pr-10 py-2.5 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer relative shadow-sm"
                >
                    <span className="truncate">{currentLabel}</span>
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <FaChevronDown className={`text-gray-400 text-xs transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    </div>
                </button>

                {/* Dropdown Menu */}
                {isOpen && (
                    <div className="absolute top-full left-0 mt-2 w-full sm:w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-[100] py-1.5 animate-in fade-in zoom-in-95 duration-100">
                        {options.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleOptionSelect(opt)}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 ${selectedOption === opt.value ? 'text-blue-600 font-bold bg-blue-50/50' : 'text-gray-700 font-medium'}`}
                            >
                                <span>{opt.label}</span>
                                {selectedOption === opt.value && <FaCheck className="text-[10px]" />}
                            </button>
                        ))}
                    </div>
                )}

                {/* Modal Overlay */}
                {showModal && (
                    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                        <div 
                            className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-300 sm:duration-200"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                        <FaCalendarAlt className="text-blue-600 text-sm sm:text-base" />
                                    </div>
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">Custom Date Range</h3>
                                        <p className="text-[10px] sm:text-xs text-gray-500">Select start and end dates</p>
                                    </div>
                                </div>
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedOption('all'); // Reset if cancelled
                                    }}
                                    className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <FaTimes />
                                </button>
                            </div>

                            <div className="p-5 sm:p-6">
                                <div className="flex flex-col gap-5 sm:gap-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider ml-1">Start Date</label>
                                            <input
                                                type="date"
                                                name="startDate"
                                                value={customRange.startDate}
                                                onChange={handleCustomDateChange}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider ml-1">End Date</label>
                                            <input
                                                type="date"
                                                name="endDate"
                                                value={customRange.endDate}
                                                onChange={handleCustomDateChange}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-center p-3 sm:p-4 bg-blue-50 rounded-xl border border-blue-100 text-blue-700">
                                        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium">
                                            <span className="whitespace-nowrap">{customRange.startDate || 'YYYY-MM-DD'}</span>
                                            <FaArrowRight className="text-[10px] opacity-50" />
                                            <span className="whitespace-nowrap">{customRange.endDate || 'YYYY-MM-DD'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 py-4 border-t border-gray-100 flex items-center gap-3 bg-gray-50/50 pb-8 sm:pb-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedOption('all');
                                    }}
                                    className="flex-1 px-4 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={applyCustomRange}
                                    disabled={!customRange.startDate || !customRange.endDate}
                                    className="flex-[1.5] sm:flex-2 px-8 py-3 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shadow-lg shadow-blue-200"
                                >
                                    Apply Filter
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            {/* Applied Custom Range Display */}
            {selectedOption === 'custom' && customRange.startDate && customRange.endDate && (
                <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 w-fit max-w-full overflow-hidden animate-in fade-in slide-in-from-top-1 duration-300">
                    <FaCalendarAlt className="text-[9px] sm:text-[10px] flex-shrink-0" />
                    <span className="truncate">{formatDate(customRange.startDate)}</span>
                    <FaArrowRight className="text-[8px] sm:text-[9px] opacity-50 flex-shrink-0" />
                    <span className="truncate">{formatDate(customRange.endDate)}</span>
                    <button 
                        type="button"
                        onClick={() => {
                            setSelectedOption('all');
                            onFilterChange({ startDate: '', endDate: '' });
                        }}
                        className="ml-1 p-0.5 hover:bg-blue-100 rounded-full transition-colors flex-shrink-0"
                    >
                        <FaTimes className="text-[9px] sm:text-[10px]" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default DateRangeFilter;
