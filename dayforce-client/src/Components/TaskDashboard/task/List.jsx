import React, { useState } from 'react';
import {
    FaSearch, FaTimes, FaCheck, FaUser, FaProjectDiagram, FaPlus,
    FaExclamationCircle, FaTrash
} from "react-icons/fa";

const List = ({ email, taskDetails, setTaskDetails, setShowList, showList, users }) => {
    // Get unique projects from localStorage
    const projects = [
        "Sales team",
        "Digital marketing team",
        "Designing and Graphics Editing",
        "Development Team",
        "vconnect globe project"
    ]

    // Local state
    const [projectList, setProjectList] = useState(projects);
    const [userList, setUserList] = useState(users);
    const [searchTerm, setSearchTerm] = useState("");

    // Filter Logic
    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        if (showList === 'userList') {
            const filteredUsers = users.filter((user) =>
                user?.userName.toLowerCase().includes(value.toLowerCase()) ||
                user?.email.toLowerCase().includes(value.toLowerCase())
            );
            setUserList(filteredUsers);
        } else {
            const filteredProjects = projects.filter((project) =>
                project.toLowerCase().includes(value.toLowerCase())
            );
            setProjectList(filteredProjects);
        }
    };

    // Selection Logic
    const handleSelect = (val, isAddNew = false) => {
        if (showList === 'userList') {
            const isSelected = taskDetails.assignedTo?.some(u => u.useremail === val.email);

            if (isSelected) {
                // Remove if already selected
                setTaskDetails(prev => ({
                    ...prev,
                    assignedTo: prev.assignedTo.filter(u => u.useremail !== val.email)
                }));
            } else {
                // Add new user
                const newUser = {
                    userName: val.userName,
                    useremail: val.email,
                    submittedDetails: null
                };
                setTaskDetails(prev => ({
                    ...prev,
                    assignedTo: [...prev.assignedTo, newUser]
                }));
            }
        } else {
            // Project Selection
            if (isAddNew) {
                const updatedProjects = [...projects, val];
                localStorage.setItem("distinct_projects", JSON.stringify(updatedProjects));
                setTaskDetails(prev => ({ ...prev, project: val }));
            } else {
                setTaskDetails(prev => ({ ...prev, project: val }));
            }
            setShowList(''); // Close modal after project selection
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[85vh]">

                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${showList === 'userList' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                            {showList === 'userList' ? <FaUser /> : <FaProjectDiagram />}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">
                                {showList === 'userList' ? "Select Team Members" : "Select Project"}
                            </h3>
                            <p className="text-xs text-gray-500">
                                {showList === 'userList' ? "Assign tasks to people" : "Choose a workspace"}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowList('')}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Search Bar */}
                <div className="p-5 pb-0">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <FaSearch className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={handleSearch}
                            placeholder={showList === 'userList' ? "Search users by name or email..." : "Search or create project..."}
                            autoFocus
                            className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50"
                        />
                    </div>
                </div>

                {/* List Area */}
                <div className="flex-1 overflow-y-auto p-5 space-y-2">
                    {/* Add New Project Option */}
                    {showList === 'projectList' && projectList.length === 0 && searchTerm && (
                        <button
                            onClick={() => handleSelect(searchTerm, true)}
                            className="w-full flex items-center gap-3 p-3 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all border border-blue-200 border-dashed"
                        >
                            <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center">
                                <FaPlus className="text-sm" />
                            </div>
                            <span className="font-medium text-sm">Create project "{searchTerm}"</span>
                        </button>
                    )}

                    {/* Empty State */}
                    {((showList === 'userList' && userList.length === 0) || (showList === 'projectList' && projectList.length === 0 && !searchTerm)) && (
                        <div className="text-center py-8">
                            <FaExclamationCircle className="mx-auto text-gray-300 text-3xl mb-3" />
                            <p className="text-gray-500 text-sm">No results found</p>
                        </div>
                    )}

                    {/* User List */}
                    {showList === 'userList' && userList.map((user, i) => {
                        const isSelected = taskDetails.assignedTo?.some(u => u.useremail === user.email);
                        return (
                            <div
                                key={i}
                                onClick={() => handleSelect(user)}
                                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${isSelected
                                        ? 'bg-blue-50 border-blue-200'
                                        : 'hover:bg-gray-50 border-transparent hover:border-gray-200'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${isSelected ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                        {user.userName.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-semibold ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>{user.userName}</p>
                                        <p className={`text-xs ${isSelected ? 'text-blue-600' : 'text-gray-500'}`}>{user.email}</p>
                                    </div>
                                </div>
                                {isSelected && (
                                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                                        <FaCheck className="text-white text-xs" />
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {/* Project List */}
                    {showList === 'projectList' && projectList.map((project, i) => {
                        const isSelected = taskDetails.project === project;
                        return (
                            <div
                                key={i}
                                onClick={() => handleSelect(project)}
                                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${isSelected
                                        ? 'bg-purple-50 border-purple-200'
                                        : 'hover:bg-gray-50 border-transparent hover:border-gray-200'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSelected ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                                        <FaProjectDiagram />
                                    </div>
                                    <span className={`text-sm font-medium ${isSelected ? 'text-purple-900' : 'text-gray-700'}`}>{project}</span>
                                </div>
                                {isSelected && (
                                    <FaCheck className="text-purple-600" />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Footer (Only for Multi-select User List) */}
                {showList === 'userList' && (
                    <div className="p-4 border-t border-gray-100 bg-gray-50">
                        <button
                            onClick={() => setShowList('')}
                            className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-all shadow-sm"
                        >
                            Done ({taskDetails.assignedTo?.length || 0} selected)
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default List;