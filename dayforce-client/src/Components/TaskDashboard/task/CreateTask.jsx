import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaTasks, FaHome, FaChevronRight, FaArrowLeft, FaEye, FaTasks as FaTasksIcon,
  FaChevronDown, FaUser, FaTimes, FaArrowUp, FaMinus, FaArrowDown, FaCircle,
  FaSpinner, FaPause, FaCheck, FaCalendarAlt, FaBold, FaItalic, FaListUl,
  FaListOl, FaLink, FaTag, FaTrash,
  FaPlus, FaSave, FaInfoCircle, FaCheckCircle, FaExclamationTriangle, FaLightbulb,
  FaCode, FaPalette, FaBug, FaClipboardCheck, FaUserPlus, FaTimesCircle
} from "react-icons/fa";
import { AddTask, updateTask } from "../../../Api/Task";
import { GetAllUsers } from "../../../Api/User";
import { getProjects, createProject, deleteProject, getTeams, createTeam, deleteTeam } from "../../../Api/Organization";
import Loader from "../../../Loader";
import { toast } from 'react-hot-toast';
import RichTextEditor from '../../Common/RichTextEditor';
import 'quill/dist/quill.snow.css';
import List from "./List";

const CreateTask = ({ taskParams }) => {
  const { state } = useLocation();
  const { EditTask, edit, navigateBack, showTaskData } = state || {};
  const Navigate = useNavigate();
  const userData = JSON.parse(window.localStorage.getItem("userData"));
  const defaultProjects = [
    "Sales team",
    "Digital marketing team",
    "Designing and Graphics Editing",
    "Development Team",
    "vconnect globe project"
  ];
  const defaultTeams = [
    "Graphic designer Team",
    "Software developer Team",
    "Sales marketing Team"
  ];
  const [projects, setProjects] = useState(defaultProjects);
  const [teams, setTeams] = useState(defaultTeams);
  const [dbProjects, setDbProjects] = useState([]);
  const [dbTeams, setDbTeams] = useState([]);
  // State Management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inputQuery, setInputQuery] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [mentionSearch, setMentionSearch] = useState("");
  const [showMentions, setShowMentions] = useState(false);

  const [showList, setShowList] = useState("");

  // Main Task Data
  const [taskDetails, setTaskDetails] = useState(EditTask ? {
    title: EditTask?.title,
    project: EditTask.project,
    description: EditTask.description,
    status: EditTask.status,
    priority: EditTask.priority,
    assignedTo: Array.isArray(EditTask.assignedTo) ? EditTask.assignedTo : (EditTask.assignedTo ? [EditTask.assignedTo] : []),
    dueDate: EditTask.dueDate,
    team: EditTask.team,
    workEstimate: EditTask?.workEstimate || 0,
    files: EditTask?.files || [],
    CreatedBy: EditTask?.CreatedBy || userData?.email || userData?.userName,
    fileId: EditTask?.fileId || "",
    plannedStartDate: EditTask?.plannedStartDate || '',
    plannedEndDate: EditTask?.plannedEndDate || '',
    actualStartDate: EditTask?.actualStartDate || '',
    actualEndDate: EditTask?.actualEndDate || '',
    spentTime: EditTask?.spentTime || 0,
    remainingWork: EditTask?.remainingWork || 0,
    aiEffort: EditTask?.aiEffort || '-',
    noAiReason: EditTask?.noAiReason || '-',
    otherReason: EditTask?.otherReason || '-',
    subTasks: EditTask?.subTasks || [],
    tags: EditTask?.tags || []
  } : {
    title: '',
    project: '',
    description: '',
    CreatedBy: userData?.email || userData?.userName,
    status: 'To Do',
    priority: 'Normal',
    assignedTo: [],
    dueDate: '',
    team: '',
    fileId: '',
    files: [],
    plannedStartDate: '',
    plannedEndDate: '',
    actualStartDate: '',
    actualEndDate: '',
    workEstimate: 0,
    spentTime: 0,
    remainingWork: 0,
    aiEffort: '-',
    noAiReason: '-',
    otherReason: '-',
    subTasks: [],
    tags: []
  });

  const [errors, setErrors] = useState({});
  // Fetch Users
  useEffect(() => {
    const GetAllUserInfo = async () => {
      const res = await GetAllUsers();
      if (res?.error) {
        toast.error(res.message || "Unable to load users");
        return;
      }
      setUsers(res?.users || []);
    };
    GetAllUserInfo();

    const loadOrgOptions = async () => {
      try {
        const [projList, teamList] = await Promise.all([getProjects(), getTeams()]);
        setDbProjects(projList);
        setDbTeams(teamList);
        const projNames = projList.map((p) => p.name).filter(Boolean);
        const teamNames = teamList.map((t) => t.name).filter(Boolean);
        setProjects(Array.from(new Set([...defaultProjects, ...projNames])));
        setTeams(Array.from(new Set([...defaultTeams, ...teamNames])));
      } catch (err) {
        console.warn("Could not load projects/teams:", err);
      }
    };
    loadOrgOptions();

    // Redirect logic
    if (edit && taskParams === 'edit') {
      if (EditTask?.CreatedBy !== (userData?.email || userData?.userName) && !userData?.isAdmin) {
        Navigate('/');
      }
    } else if (taskParams !== 'create') {
      Navigate('/');
    }
  }, []);

  // Handlers
  const handleChange = (e) => {
    setTaskDetails({ ...taskDetails, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };


  const handleAddUser = (user) => {
    // Backend expects 'useremail', so we ensure it's present
    const userToAdd = {
      ...user,
      useremail: user.email || user.useremail, // Map email to useremail
    };

    if (!taskDetails.assignedTo.some(u => (u.useremail || u.email) === (user.email || user.useremail))) {
      setTaskDetails({ ...taskDetails, assignedTo: [...taskDetails.assignedTo, userToAdd] });
    }
    setShowUserDropdown(false);
    setInputQuery("");
    if (errors.assignedTo) setErrors({ ...errors, assignedTo: null });
  };



  const handleDescriptionChange = (e) => {
    const html = e.htmlValue || "";
    setTaskDetails({ ...taskDetails, description: html });
    if (errors.description) setErrors({ ...errors, description: null });

    // Detect @ for suggestions - robust check for trailing newlines
    const text = (e.textValue || "").replace(/\n$/, "");
    const match = text.match(/@(\w*)$/);

    if (match) {
      setMentionSearch(match[1]);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (userName) => {
    // Naive replacement for the description field
    const words = taskDetails.description.split(/(\s+|<[^>]*>)/);
    for (let i = words.length - 1; i >= 0; i--) {
      if (words[i].startsWith("@") || words[i].includes("@")) {
        if (words[i].includes(`@${mentionSearch}`)) {
          words[i] = `<span style="color: #04383f; font-weight: bold;">@${userName}</span>&nbsp;`;
          break;
        }
      }
    }
    setTaskDetails({ ...taskDetails, description: words.join("") });
    setShowMentions(false);
  };

  const handleRemoveUser = (email) => {
    setTaskDetails({
      ...taskDetails,
      assignedTo: taskDetails.assignedTo.filter(u => (u.useremail || u.email) !== email)
    });
  };

  // UI Local Handlers
  const [newTag, setNewTag] = useState("");
  const [newSubtask, setNewSubtask] = useState("");

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && newTag.trim()) {
      setTaskDetails({ ...taskDetails, tags: [...taskDetails.tags, newTag.trim()] });
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setTaskDetails({ ...taskDetails, tags: taskDetails.tags.filter(tag => tag !== tagToRemove) });
  };

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      setTaskDetails({
        ...taskDetails,
        subTasks: [...taskDetails.subTasks, { title: newSubtask, status: 'Todo', description: '', timeTaken: 0 }]
      });
      setNewSubtask("");
    }
  };

  // Validation
  const validateForm = () => {
    let newErrors = {};
    const requiredFields = ["title", "project", "status", "priority", "dueDate", "team"];

    requiredFields.forEach((field) => {
      if (!taskDetails[field] || String(taskDetails[field]).trim() === "") {
        newErrors[field] = `${field} is required`;
      }
    });

    if (taskDetails.title.length < 5) newErrors.title = "Title must be at least 5 characters";

    if (taskDetails.assignedTo.length === 0) newErrors.assignedTo = "At least one user must be assigned";
    if (taskDetails.workEstimate <= 0) newErrors.workEstimate = "Work Estimate > 0";

    // Date Logic Validation
    if (taskDetails.plannedStartDate && taskDetails.plannedEndDate && taskDetails.plannedEndDate < taskDetails.plannedStartDate) {
      newErrors.plannedEndDate = "End date cannot be before start date";
    }
    if (taskDetails.actualStartDate && taskDetails.actualEndDate && taskDetails.actualEndDate < taskDetails.actualStartDate) {
      newErrors.actualEndDate = "Actual end date cannot be before start date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit
  const handleSubmit = async () => {
    if (loading) return;

    if (validateForm()) {
      setLoading(true);

      try {
        const finalPayload = { ...taskDetails };

        let res;
        if (edit) {
          res = await updateTask(EditTask?.id, finalPayload);
        } else {
          res = await AddTask(finalPayload);
        }

        if (res?.status === 201 || res?.status === 200) {
          toast.success(res?.message);
          setTimeout(() => {
            edit ? Navigate(navigateBack, { state: { showTaskData } }) : Navigate('/myTasks');
          }, 1500);
        } else {
          toast.error(res?.message || "Failed to save task");
        }
      } catch (error) {
        console.error(error);
        toast.error(error?.message || "Something went wrong saving task");
      } finally {
        setLoading(false);
      }
    } else {
      toast.error("Please fill all required fields");
    }
  };

  const completionPercentage = () => {
    const required = ["title", "project", "description", "status", "priority", "dueDate", "team", "assignedTo"];
    const filled = required.filter(field => {
      if (field === 'assignedTo') return taskDetails.assignedTo.length > 0;
      return taskDetails[field] && String(taskDetails[field]).trim() !== "";
    });
    return Math.round((filled.length / required.length) * 100);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 h-full">
      {/* Page Header */}
      <div id="page-header" className="bg-white border-b border-gray-200 px-8 max-sm:p-2 py-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">

              <a href="/myTasks" className="hover:text-gray-700">My Tasks</a>
              <FaChevronRight className="text-xs" />
              <span className="text-gray-900 font-medium">{edit ? "Edit Task" : "Create Task"}</span>
            </div>
            <h1 className="text-3xl max-sm:text-xl font-bold text-gray-900">{edit ? "Update Task" : "Create New Task"}</h1>
            <p className="text-gray-600 mt-1">Fill in the details to create a comprehensive task for your team</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => Navigate('/myTasks')}
              className="flex max-sm:w-[110px]  items-center  gap-2 px-2 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all">
              <FaArrowLeft />
              <span>Back to Tasks</span>
            </button>
          </div>
        </div>
      </div>

      <div id="create-task-content" className="max-sm:p-2 p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Column (Main Form) */}
          <div className="lg:col-span-2 space-y-6">

            {/* Basic Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Basic Information</h2>
                  <p className="text-sm text-gray-500">Enter the fundamental details of your task</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                  Required Fields
                </div>
              </div>

              <div className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Task Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaTasksIcon className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="title"
                      value={taskDetails.title}
                      onChange={handleChange}
                      placeholder="Enter a clear and descriptive task name..."
                      className={`w-full pl-12 pr-4 py-3 border ${errors.title ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm`}
                    />
                  </div>
                  {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                </div>

                {/* Project & Team */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        Project <span className="text-red-500">*</span>
                      </label>
                      {userData?.isAdmin && (
                        <div className="flex items-center gap-3">
                          {taskDetails.project && (
                            <button
                              type="button"
                              onClick={async () => {
                                const selectedName = taskDetails.project;
                                if (!window.confirm(`Remove project "${selectedName}"?`)) return;
                                const match = dbProjects.find((p) => p.name === selectedName);
                                try {
                                  if (match?.id) {
                                    await deleteProject(match.id);
                                    setDbProjects((prev) => prev.filter((p) => p.id !== match.id));
                                  }
                                  setProjects((prev) => prev.filter((p) => p !== selectedName));
                                  setTaskDetails((prev) => ({ ...prev, project: "" }));
                                  toast.success("Project removed");
                                } catch (err) {
                                  toast.error(err?.response?.data?.error || "Failed to remove project");
                                }
                              }}
                              className="text-xs font-semibold text-red-400 hover:underline flex items-center gap-1"
                            >
                              <FaTrash className="text-[10px]" /> Remove
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              const name = window.prompt("Enter new Project title:");
                              if (!name || !name.trim()) return;
                              const trimmed = name.trim();
                              try {
                                const res = await createProject(trimmed);
                                if (res?.project) {
                                  setDbProjects((prev) => [...prev, res.project]);
                                }
                                setProjects((prev) => Array.from(new Set([...prev, trimmed])));
                                setTaskDetails((prev) => ({ ...prev, project: trimmed }));
                                toast.success("Project added");
                              } catch (err) {
                                toast.error(err?.response?.data?.error || "Failed to add project");
                              }
                            }}
                            className="text-xs font-semibold text-amber-400 hover:underline flex items-center gap-1"
                          >
                            <FaPlus className="text-[10px]" /> Add Project
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="relative">
                      <select
                        name="project"
                        value={taskDetails.project}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border ${errors.project ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none bg-white`}
                      >
                        <option value="">Select a project...</option>
                        {projects.map((project, index) => (
                          <option key={index} value={project}>
                            {project}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <FaChevronDown className="text-gray-400 text-xs" />
                      </div>
                    </div>
                    {errors.project && <p className="text-red-500 text-xs mt-1">{errors.project}</p>}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        Team <span className="text-red-500">*</span>
                      </label>
                      {userData?.isAdmin && (
                        <div className="flex items-center gap-3">
                          {taskDetails.team && (
                            <button
                              type="button"
                              onClick={async () => {
                                const selectedName = taskDetails.team;
                                if (!window.confirm(`Remove team "${selectedName}"?`)) return;
                                const match = dbTeams.find((t) => t.name === selectedName);
                                try {
                                  if (match?.id) {
                                    await deleteTeam(match.id);
                                    setDbTeams((prev) => prev.filter((t) => t.id !== match.id));
                                  }
                                  setTeams((prev) => prev.filter((t) => t !== selectedName));
                                  setTaskDetails((prev) => ({ ...prev, team: "" }));
                                  toast.success("Team removed");
                                } catch (err) {
                                  toast.error(err?.response?.data?.error || "Failed to remove team");
                                }
                              }}
                              className="text-xs font-semibold text-red-400 hover:underline flex items-center gap-1"
                            >
                              <FaTrash className="text-[10px]" /> Remove
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              const name = window.prompt("Enter new Team name:");
                              if (!name || !name.trim()) return;
                              const trimmed = name.trim();
                              try {
                                const res = await createTeam(trimmed);
                                if (res?.team) {
                                  setDbTeams((prev) => [...prev, res.team]);
                                }
                                setTeams((prev) => Array.from(new Set([...prev, trimmed])));
                                setTaskDetails((prev) => ({ ...prev, team: trimmed }));
                                toast.success("Team added");
                              } catch (err) {
                                toast.error(err?.response?.data?.error || "Failed to add team");
                              }
                            }}
                            className="text-xs font-semibold text-amber-400 hover:underline flex items-center gap-1"
                          >
                            <FaPlus className="text-[10px]" /> Add Team
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="relative">
                      <select
                        name="team"
                        value={taskDetails.team}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border ${errors.team ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none bg-white`}
                      >
                        <option value="">Select a team...</option>
                        {teams.map((teamName, index) => (
                          <option key={index} value={teamName}>
                            {teamName}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <FaChevronDown className="text-gray-400 text-xs" />
                      </div>
                    </div>
                    {errors.team && <p className="text-red-500 text-xs mt-1">{errors.team}</p>}
                  </div>
                </div>

                {/* Assigned To */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Assigned To <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaUser className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search and select team member..."
                      value={inputQuery}
                      onChange={(e) => {
                        setInputQuery(e.target.value);
                        setShowUserDropdown(true);
                      }}
                      onFocus={() => setShowUserDropdown(true)}
                      className={`w-full pl-12 pr-4 py-3 border ${errors.assignedTo ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm`}
                    />
                    {showUserDropdown && inputQuery && (
                      <div className="absolute z-10 w-full bg-white border border-gray-200 mt-1 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {users.filter(u => u.userName.toLowerCase().includes(inputQuery.toLowerCase())).map(user => (
                          <div
                            key={user._id}
                            onClick={() => handleAddUser(user)}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm flex items-center gap-2"
                          >
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">
                              {user.userName.charAt(0)}
                            </div>
                            {user.userName} <span className="text-xs text-gray-500">({user.email})</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {taskDetails.assignedTo.map((user, idx) => (
                      <button key={idx} type="button" onClick={() => handleRemoveUser(user.useremail || user.email)} className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition-all">
                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-blue-600 text-xs font-bold border border-blue-200">
                          {user.userName.charAt(0)}
                        </div>
                        <span>{user.userName}</span>
                        <FaTimes className="text-xs" />
                      </button>
                    ))}
                  </div>
                  {errors.assignedTo && <p className="text-red-500 text-xs mt-1">{errors.assignedTo}</p>}
                </div>

                {/* Priority & Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Priority <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {['High', 'Medium', 'Low', 'Normal'].map(p => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => handleChange({ target: { name: 'priority', value: p } })}
                          className={`flex items-center justify-center gap-2 px-4 py-3 border rounded-lg font-medium transition-all ${taskDetails.priority === p ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                        >
                          {p === 'High' ? <FaArrowUp /> : p === 'Medium' ? <FaMinus /> : p === 'Low' ? <FaArrowDown /> : <FaCircle className="text-xs" />}
                          <span>{p}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Status <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {['To Do', 'In Progress', 'On Hold', 'Completed', 'Closed'].map(s => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleChange({ target: { name: 'status', value: s } })}
                          className={`flex items-center justify-center gap-2 px-2 py-3 border rounded-lg font-medium transition-all text-xs lg:text-sm ${taskDetails.status === s ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                        >
                          {s === 'To Do' ? <FaCircle className="text-xs" /> : s === 'In Progress' ? <FaSpinner /> : s === 'On Hold' ? <FaPause /> : s === 'Closed' ? <FaTimesCircle /> : <FaCheck />}
                          <span>{s}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Dates Tracking Section */}
                <div className="pt-6 border-t border-gray-100 dark:border-slate-700">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <FaCalendarAlt className="text-blue-500" />
                    Project Timeline
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Planned Dates */}
                    <div className="space-y-4 p-4 bg-blue-50/50 dark:bg-slate-800 rounded-xl border border-blue-100 dark:border-slate-700">
                      <p className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">Planned Schedule</p>
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Planned Start</label>
                          <input
                            type="date"
                            name="plannedStartDate"
                            value={taskDetails.plannedStartDate}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 border ${errors.plannedStartDate ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Planned End</label>
                          <input
                            type="date"
                            name="plannedEndDate"
                            value={taskDetails.plannedEndDate}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 border ${errors.plannedEndDate ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none`}
                          />
                          {errors.plannedEndDate && <p className="text-red-500 text-[10px] mt-1">{errors.plannedEndDate}</p>}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4 p-4 bg-blue-50/50 dark:bg-slate-800 rounded-xl border border-blue-100 dark:border-slate-700">
                      <p className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider"> Total Estimate time</p>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Total Work (Hours)</label>
                        <input
                          type="number"
                          name="workEstimate"
                          value={taskDetails.workEstimate}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setTaskDetails({
                              ...taskDetails,
                              workEstimate: val,
                              remainingWork: val - (taskDetails.spentTime || 0)
                            });
                          }}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                          placeholder="e.g. 24"
                        />
                      </div>
                    </div>
                    {/* Actual Dates */}
                    {/* <div className="space-y-4 p-4 bg-green-50/50 rounded-xl border border-green-100">
                      <p className="text-xs font-bold text-green-700 uppercase tracking-wider">Actual Execution</p>
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Actual Start</label>
                          <input
                            type="date"
                            name="actualStartDate"
                            value={taskDetails.actualStartDate}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Actual End</label>
                          <input
                            type="date"
                            name="actualEndDate"
                            value={taskDetails.actualEndDate}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 border ${errors.actualEndDate ? 'border-red-500' : 'border-gray-300'} rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none`}
                          />
                          {errors.actualEndDate && <p className="text-red-500 text-[10px] mt-1">{errors.actualEndDate}</p>}
                        </div>
                      </div>
                    </div> */}
                  </div>
                </div>

                {/* Due Date (Original) */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Submission Due Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaCalendarAlt className="text-gray-400" />
                    </div>
                    <input
                      type="date"
                      name="dueDate"
                      value={taskDetails.dueDate}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 border ${errors.dueDate ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm`}
                    />
                  </div>
                  {errors.dueDate && <p className="text-red-500 text-xs mt-1">{errors.dueDate}</p>}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Task Description</h2>
                <p className="text-sm text-gray-500">Provide detailed information about the task objectives and requirements</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <div className="relative min-w-0 max-w-full overflow-hidden">
                  <RichTextEditor
                    value={taskDetails.description}
                    onTextChange={handleDescriptionChange}
                    style={{ height: '200px' }}
                    placeholder="Describe the task in detail..."
                  />

                  {showMentions && users.length > 0 && (
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-2xl border border-gray-200 z-[9999] max-h-60 overflow-y-auto ring-1 ring-black ring-opacity-5">
                      <div className="p-2 border-b border-gray-100 bg-gray-50 text-[10px] font-bold text-gray-400 uppercase flex justify-between">
                        <span>Mention Someone</span>
                        {mentionSearch && <span className="text-blue-500">Searching: {mentionSearch}</span>}
                      </div>
                      {users.filter(u => (u.userName || "").toLowerCase().includes(mentionSearch.toLowerCase()) || (u.email || "").toLowerCase().includes(mentionSearch.toLowerCase())).length > 0 ? (
                        users.filter(u => (u.userName || "").toLowerCase().includes(mentionSearch.toLowerCase()) || (u.email || "").toLowerCase().includes(mentionSearch.toLowerCase())).map((u, i) => (
                          <div
                            key={i}
                            onClick={() => insertMention(u.userName)}
                            className="p-2 hover:bg-blue-50 cursor-pointer flex items-center gap-2 border-b border-gray-50 last:border-0 transition-colors"
                          >
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600 border border-blue-200">
                              {u.userName.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-gray-900 truncate">{u.userName}</p>
                              <p className="text-[10px] text-gray-500 truncate">{u.email}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-xs text-gray-400 italic">No users found for "@{mentionSearch}"</div>
                      )}
                    </div>
                  )}
                </div>
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Tags & Labels
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {taskDetails.tags.map((tag, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                        <FaTag className="text-[10px]" />
                        {tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-blue-900">
                          <FaTimes className="text-[10px]" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={handleAddTag}
                      placeholder="Add tags (press Enter to add)..."
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>



            {/* Estimates and AI Progress */}
            {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Estimates Time</h2>
                  <p className="text-sm text-gray-500">Resource estimation and AI usage tracking</p>
                </div>
              </div> */}

            {/* <div className="space-y-6"> */}
            {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Total Work (Hours)</label>
                    <input
                      type="number"
                      name="workEstimate"
                      value={taskDetails.workEstimate}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setTaskDetails({
                          ...taskDetails,
                          workEstimate: val,
                          remainingWork: val - (taskDetails.spentTime || 0)
                        });
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      placeholder="e.g. 24"
                    />
                  </div> */}
            {/* <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Plan Effort Using AI</label>
                    <select
                      name="aiEffort"
                      value={taskDetails.aiEffort}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    >
                      <option value="-">-</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                      <option value="Partial">Partial</option>
                    </select>
                  </div> */}
            {/* </div> */}

            {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Reason for Not Using AI</label>
                    <select
                      name="noAiReason"
                      value={taskDetails.noAiReason}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    >
                      <option value="-">-</option>
                      <option value="Complexity">High Complexity</option>
                      <option value="Security">Security Policy</option>
                      <option value="Accuracy">Accuracy Concerns</option>
                      <option value="Other">Other (Specify Below)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Other Reason</label>
                    <input
                      type="text"
                      name="otherReason"
                      value={taskDetails.otherReason}
                      onChange={handleChange}
                      placeholder="Specify other reason..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                </div> */}
            {/* </div> */}
            {/* </div> */}


          </div>

          {/* Right Column (Sidebar Widgets) */}
          <div className="space-y-6">

            {/* Validation Status */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 rounded-xl shadow-sm border border-blue-200 dark:border-slate-700 p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FaClipboardCheck className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Form Status</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Required fields completion</p>
                </div>
              </div>
              <div className="space-y-2">
                {["title", "project", "team", "priority", "status", "dueDate"].map(f => (
                  <div key={f} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300 capitalize">{f}</span>
                    {taskDetails[f] ? <FaCheckCircle className="text-green-500" /> : <FaExclamationTriangle className="text-red-500" />}
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-blue-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">Completion</span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{completionPercentage()}%</span>
                </div>
                <div className="w-full h-2 bg-blue-200 dark:bg-slate-700 rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${completionPercentage()}%` }}></div>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FaLightbulb className="text-yellow-600 dark:text-yellow-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Quick Tips</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Best practices</p>
                </div>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <FaCheck className="text-green-600 dark:text-green-500 mt-0.5" />
                  <span>Use clear, action-oriented names</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <FaCheck className="text-green-600 dark:text-green-500 mt-0.5" />
                  <span>Set realistic due dates</span>
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* Form Actions */}
        <div className="mt-8 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sticky bottom-0 z-20">
          <div className="flex items-center justify-between">
            <button
              onClick={() => Navigate('/myTasks')}
              className="flex items-center gap-2 px-4 py-2.5 border border-red-300 dark:border-red-500/30 rounded-lg text-red-600 font-medium hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
              <FaTrash />
              <span>Discard</span>
            </button>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:inline-block">
                <FaInfoCircle className="inline mr-1" />
                All changes are verified
              </span>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md disabled:opacity-50">
                {loading ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                <span>{edit ? "Update Task" : "Create Task"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      {showList && <List email={userData.email} taskDetails={taskDetails} setTaskDetails={setTaskDetails} setShowList={setShowList} showList={showList} users={users} />}
    </div>
  );
};

export default CreateTask;
