import React, { useEffect, useState } from 'react';
import {
  FaCheckCircle, FaEdit, FaUser, FaCalendarAlt, FaFileAlt, FaHome, FaChevronRight,
  FaChevronLeft, FaTimes, FaArrowLeft, FaTrash, FaCode, FaArrowUp, FaUsers, FaSmile,
  FaAt, FaFilter, FaComment, FaCheck, FaPlus, FaClock, FaShare, FaClone,
  FaDownload, FaEye, FaFilePdf, FaFileExcel, FaFileWord, FaFileImage, FaFileCode,
  FaSpinner, FaCircle, FaTasks, FaExclamationTriangle
} from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import { getTasksBytaskId, UpdateTaskStatus, UserTaskSubmission_comments, UserTaskSubmission, UpdateTaskSpentTime, UpdateTaskSubTasks } from '../../Api/Task';
import { getFile_by_id, getFile_by_filename } from '../../Api/Files';
import { toast } from 'react-hot-toast';
// import { Utils } from '../../Assets/Utils';
import { MonthDate, ConvertDateToIST } from '../../Api/api';
import { GetAllUsers } from '../../Api/User';
import { RetangleSketon } from '../../Pages/LoadingPage/Skeleton/RetangleSketon';
import RichTextEditor from '../Common/RichTextEditor';

const ViewTask = ({ showTaskData, taskId, setTaskId, toggleSidebar }) => {
  const Navigate = useNavigate();
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  const [task, setTask] = useState(null);
  const [submitData, setSubmitData] = useState({
    comments: [], description: "", files: [], fileId: "", submittedDate: ""
  });
  const [newComment, setNewComment] = useState("");
  const user = window.localStorage.getItem('userData') ? JSON.parse(window.localStorage.getItem('userData')) : null;
  const [loading, setLoading] = useState(true);
  const [fileLoading, setFileLoading] = useState({ isload: false, index: 0 });
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [submissionDescription, setSubmissionDescription] = useState("");
  const [submissionSpentTime, setSubmissionSpentTime] = useState(0);
  const [submissionStatus, setSubmissionStatus] = useState("");
  const [submissionAiEffort, setSubmissionAiEffort] = useState("-");
  const [submissionNoAiReason, setSubmissionNoAiReason] = useState("-");
  const [submissionOtherReason, setSubmissionOtherReason] = useState("");
  const [submissionActualStart, setSubmissionActualStart] = useState("");
  const [submissionActualEnd, setSubmissionActualEnd] = useState("");
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  const [pendingSubmissionFiles, setPendingSubmissionFiles] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const viewerImage = galleryImages[activeImageIndex] || null;

  useEffect(() => {
    if (!isViewerOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        setActiveImageIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowLeft') {
        setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1));
      } else if (e.key === 'Escape') {
        setIsViewerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isViewerOpen, galleryImages.length]);
  const [isSpentTimeModalOpen, setIsSpentTimeModalOpen] = useState(false);
  const [logSpentTimeData, setLogSpentTimeData] = useState({
    hours: "",
    date: new Date().toISOString().split('T')[0],
    comment: ""
  });
  const [allUsers, setAllUsers] = useState([]);
  const [mentionSearch, setMentionSearch] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionTarget, setMentionTarget] = useState("comment"); // "comment" | "submission"
  const [cursorIndex, setCursorIndex] = useState(0);
  const [isSubtaskModalOpen, setIsSubtaskModalOpen] = useState(false);
  const [editingSubtaskIndex, setEditingSubtaskIndex] = useState(null);
  const [subtaskForm, setSubtaskForm] = useState({
    title: "",
    status: "Todo",
    description: "",
    timeTaken: 0
  });
  const [editingCommentIndex, setEditingCommentIndex] = useState(null);
  const [editCommentText, setEditCommentText] = useState("");
  const canEditSpentTime =
    user?.isAdmin || user?.email === task?.CreatedBy || user?.userName === task?.CreatedBy || user?.email === task?.assignedTo?.useremail;
  const canManageSubtasks = user?.isAdmin || user?.email === task?.CreatedBy || user?.userName === task?.CreatedBy || user?.email === task?.assignedTo?.useremail;
  const canUpdate = user?.isAdmin || user?.email === task?.CreatedBy || user?.userName === task?.CreatedBy || user?.email === task?.assignedTo?.useremail;

  const getTask = async () => {
    setLoading(true);
    try {
      const res = await getTasksBytaskId(taskId);
      setTask(res?.task);
      if (res?.task?.assignedTo?.submittedDetails) {
        const submittedDetailsPayload = res?.task?.assignedTo?.submittedDetails;
        setSubmitData({
          comments: submittedDetailsPayload?.comments || [],
          description: submittedDetailsPayload?.description || "",
          files: submittedDetailsPayload?.files || [],
          fileId: submittedDetailsPayload?.fileId || "",
          submittedDate: submittedDetailsPayload?.submittedDate || "",
          aiEffort: submittedDetailsPayload?.aiEffort || "",
          noAiReason: submittedDetailsPayload?.noAiReason || "",
          otherReason: submittedDetailsPayload?.otherReason || "",
          actualStart: submittedDetailsPayload?.actualStart || "",
          actualEnd: submittedDetailsPayload?.actualEnd || ""
        });
        setSubmissionAiEffort(submittedDetailsPayload?.aiEffort || "-");
        setSubmissionNoAiReason(submittedDetailsPayload?.noAiReason || "-");
        setSubmissionOtherReason(submittedDetailsPayload?.otherReason || "");
        setSubmissionActualStart(submittedDetailsPayload?.actualStart || "");
        setSubmissionActualEnd(submittedDetailsPayload?.actualEnd || "");
        // setIsSubmitModalOpen(submittedDetailsPayload?.submittedDate ? false : true);
      }
    } catch (error) {
      console.error("Error fetching task", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTask();
    const fetchUsers = async () => {
      if (!user) return; // Skip fetching users if not logged in to avoid 401 error
      const res = await GetAllUsers();
      if (res && res.users) {
        setAllUsers(res.users);
      }
    };
    fetchUsers();
  }, [taskId]);

  const getFileUrl = async (filename, index, fId = task?.fileId, action = 'download') => {
    try {
      setFileLoading({ isload: true, index: index });

      // 1. Direct URL
      if (typeof filename === 'string' && (filename.startsWith('http://') || filename.startsWith('https://'))) {
        if (action === 'view') {
          if (isImageFile(filename)) {
            // Find any other image URLs from submitData.files or task.files to allow Next/Prev navigation
            const relatedFiles = [...(submitData?.files || []), ...(task?.files || [])];
            const allImageUrls = Array.from(new Set(
              relatedFiles.filter(f => 
                typeof f === 'string' && 
                (f.startsWith('http://') || f.startsWith('https://')) && 
                isImageFile(f)
              )
            ));
            if (!allImageUrls.includes(filename)) {
              allImageUrls.unshift(filename);
            }
            setGalleryImages(allImageUrls);
            setActiveImageIndex(Math.max(0, allImageUrls.indexOf(filename)));
            setIsViewerOpen(true);
          } else {
            window.open(filename, '_blank');
          }
        } else {
          const a = document.createElement("a");
          a.href = filename;
          a.target = "_blank";
          a.download = filename.split('/').pop().split('?')[0];
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        setFileLoading({ isload: false, index: index });
        return;
      }

      // Fallback to existing fileId lookup
      const fileResult = await getFile_by_id(fId);
      if (!fileResult || fileResult.length === 0) {
        toast.error("File record not found");
        setFileLoading({ isload: false, index: index });
        return;
      }

      const realIndex = index >= 999 ? index - 999 : index;
      const fileIdToDownload = fileResult[realIndex] || fileResult[0];

      if (!fileIdToDownload) {
        toast.error("Specific file not found in record");
        setFileLoading({ isload: false, index: index });
        return;
      }

      // Check whether the file record contains a direct URL.
      if (typeof fileIdToDownload === 'string' && (fileIdToDownload.startsWith('http://') || fileIdToDownload.startsWith('https://'))) {
        if (action === 'view') {
          if (isImageFile(fileIdToDownload) || isImageFile(filename)) {
            setGalleryImages([fileIdToDownload]);
            setActiveImageIndex(0);
            setIsViewerOpen(true);
          } else {
            window.open(fileIdToDownload, '_blank');
          }
        } else {
          const a = document.createElement("a");
          a.href = fileIdToDownload;
          a.target = "_blank";
          a.download = filename || fileIdToDownload.split('/').pop().split('?')[0];
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        setFileLoading({ isload: false, index: index });
        return;
      }

      const filedata = await getFile_by_filename(fileIdToDownload);
      if (!filedata) {
        toast.error("File data not found");
        setFileLoading({ isload: false, index: index });
        return;
      }

      const extension = (filename || "").split('.').pop().toLowerCase();
      const isImg = isImageFile(filename);
      const mimeType = isImg ? `image/${extension === 'jpg' ? 'jpeg' : extension}` : 'application/pdf';

      const blob = new Blob([filedata], { type: mimeType });
      const url = URL.createObjectURL(blob);

      if (action === 'view') {
        if (isImg) {
          setGalleryImages([url]);
          setActiveImageIndex(0);
          setIsViewerOpen(true);
        } else {
          window.open(url, '_blank');
        }
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = filename || "download";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
      setFileLoading({ isload: false, index: index });
    } catch (error) {
      setFileLoading({ isload: false, index: index });
      console.error("Error downloading file:", error);
      toast.error("Could not download file");
    }
  };

  const handleLogSpentTime = async () => {
    if (!logSpentTimeData.hours || parseFloat(logSpentTimeData.hours) <= 0) {
      toast.error("Please enter valid hours");
      return;
    }

    try {
      const payload = {
        spentTime: parseFloat(logSpentTimeData.hours),
        date: logSpentTimeData.date,
        comment: logSpentTimeData.comment
      };
      const res = await UpdateTaskSpentTime(taskId, payload);
      toast.success(res?.message || "Time logged successfully");
      setIsSpentTimeModalOpen(false);
      setLogSpentTimeData({
        hours: "",
        date: new Date().toISOString().split('T')[0],
        comment: ""
      });
      getTask();
    } catch (e) {
      toast.error("Failed to log time");
    }
  };

  const handleUpdateStatus = async (status) => {
    if (task?.status === status) {
      toast.error("Task is already in this status");
      return;
    }
    try {
      const res = await UpdateTaskStatus(taskId, status);
      toast.success(res.message);
      getTask();
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  const formatRichText = (html) => {
    if (!html) return "";
    
    // Parse the HTML to safely auto-linkify text nodes without affecting attributes
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    const walk = document.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    const nodesToReplace = [];
    while (node = walk.nextNode()) {
      if (node.parentNode && node.parentNode.tagName !== 'A') {
        nodesToReplace.push(node);
      }
    }
    
    const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
    
    nodesToReplace.forEach(node => {
        const text = node.nodeValue;
        if (urlRegex.test(text)) {
            urlRegex.lastIndex = 0; // reset
            const fragment = document.createDocumentFragment();
            let lastIndex = 0;
            text.replace(urlRegex, (match, offset) => {
                if (offset > lastIndex) {
                    fragment.appendChild(document.createTextNode(text.substring(lastIndex, offset)));
                }
                const a = document.createElement('a');
                a.href = match.toLowerCase().startsWith('http') ? match : `https://${match}`;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = match;
                // Add styling to make it look like a link
                a.style.color = '#04383f';
                a.style.textDecoration = 'underline';
                a.style.cursor = 'pointer';
                a.style.wordBreak = 'break-all';
                a.style.overflowWrap = 'anywhere';
                fragment.appendChild(a);
                lastIndex = offset + match.length;
                return match;
            });
            if (lastIndex < text.length) {
                fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
            }
            node.parentNode.replaceChild(fragment, node);
        }
    });

    let processed = doc.body.innerHTML;

    // Fix protocol-less links in href and ensure proper redirection attributes
    processed = processed.replace(/href="([^"]+)"/g, (match, p1) => {
      let url = p1;
      if (!url.startsWith('http') && !url.startsWith('/') && !url.startsWith('mailto:') && !url.startsWith('tel:')) {
        url = `https://${url}`;
      }
      // Ensure target="_blank" and rel for all external links
      if (url.startsWith('http')) {
        return `href="${url}" target="_blank" rel="noopener noreferrer" style="color: #04383f; text-decoration: underline; word-break: break-all; overflow-wrap: anywhere;"`;
      }
      return `href="${url}" style="color: #04383f; text-decoration: underline; word-break: break-all; overflow-wrap: anywhere;"`;
    });

    // Highlight @mentions: find @username and wrap in span
    // Assuming usernames are alphanumeric + some symbols as defined in backend regex [\w\.-]+
    processed = processed.replace(/@([\w\.-]+)/g, '<span style="color: #04383f; font-weight: bold; cursor: pointer;">@$1</span>');

    // Highlight Task IDs: find Task ID: #1234abcd or just #1234abcd and wrap in a link
    processed = processed.replace(/(^|[^a-zA-Z0-9_#])(?:Task\s*ID:\s*)?#([a-fA-F0-9]{8,24})\b/ig, (match, prefix, id, offset, string) => {
      if (!match.toLowerCase().includes('task')) {
         if (prefix === ':' || prefix === '/' || prefix === '=' || prefix === '"' || prefix === "'") {
             return match;
         }
         if (prefix.match(/\s/)) {
             const before = string.substring(Math.max(0, offset - 15), offset);
             if (before.match(/:\s*$/)) {
                 return match;
             }
         }
      }
      return `${prefix}<a href="/project/${id}" target="_blank" rel="noopener noreferrer" style="color: #04383f; text-decoration: underline; cursor: pointer;">${match.substring(prefix.length)}</a>`;
    });

    return processed;
  };

  const handleRichTextClick = (e) => {
    if (e.target.tagName.toLowerCase() === 'img') {
      e.stopPropagation();
      const clickedSrc = e.target.src;

      // 1. Check if the clicked image is part of the comments thread
      const commentsContainer = document.getElementById('comments-thread-container') || e.target.closest('#comments-thread-container');
      const isInsideComments = Boolean(
        commentsContainer && (commentsContainer.contains(e.target) || e.target.closest('.rich-text-content'))
      );

      let imagesList = [];

      if (isInsideComments) {
        // Collect all images currently rendered in the comments thread DOM
        if (commentsContainer) {
          const domImages = Array.from(commentsContainer.querySelectorAll('img'))
            .map(img => img.src)
            .filter(Boolean);
          imagesList.push(...domImages);
        }

        // Also extract images from submitData.comments in state (in visual order: reversed)
        if (Array.isArray(submitData?.comments)) {
          const reversedComments = submitData.comments.slice(0).reverse();
          reversedComments.forEach((c) => {
            const html = typeof c === 'string' ? c : c?.comment || '';
            const regex = /<img[^>]+src=["']([^"']+)["']/gi;
            let match;
            while ((match = regex.exec(html)) !== null) {
              if (match[1]) imagesList.push(match[1]);
            }
          });
        }
      } else {
        // If clicked outside comments (e.g. task description or submission description)
        const parentContainer = e.target.closest('.rich-text-content') || e.target.closest('div');
        if (parentContainer) {
          const containerImages = Array.from(parentContainer.querySelectorAll('img'))
            .map(img => img.src)
            .filter(Boolean);
          imagesList.push(...containerImages);
        }
      }

      // Fallback: If only 1 image found, also query all rich-text images across the page
      if (imagesList.length <= 1) {
        const allPageImages = Array.from(document.querySelectorAll('.rich-text-content img'))
          .map(img => img.src)
          .filter(Boolean);
        if (allPageImages.length > 1) {
          imagesList.push(...allPageImages);
        }
      }

      // Deduplicate images while keeping order
      const uniqueImages = Array.from(new Set(imagesList));
      if (!uniqueImages.includes(clickedSrc)) {
        uniqueImages.unshift(clickedSrc);
      }

      const initialIndex = uniqueImages.indexOf(clickedSrc);
      setGalleryImages(uniqueImages);
      setActiveImageIndex(initialIndex >= 0 ? initialIndex : 0);
      setIsViewerOpen(true);
    }
  };

  const handleTextChange = (e) => {
    const html = e.htmlValue || "";
    setNewComment(html);
    setMentionTarget("comment");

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

  const handleSubmissionDescriptionChange = (e) => {
    const html = e.htmlValue || "";
    setSubmissionDescription(html);
    setMentionTarget("submission");

    // Detect @ for suggestions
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
    // This is a naive implementation as Quill/PrimeReact doesn't expose easy cursor insertion via state
    // We'll replace the last @query with the full @username
    const currentText = mentionTarget === "comment" ? newComment : submissionDescription;
    const words = currentText.split(/(\s+|<[^>]*>)/);
    for (let i = words.length - 1; i >= 0; i--) {
      if (words[i].startsWith("@") || words[i].includes("@")) {
         // Try to find the word that has the @ query
         if (words[i].includes(`@${mentionSearch}`)) {
            words[i] = `<span style="color: #04383f; font-weight: bold;">@${userName}</span>&nbsp;`;
            break;
         }
      }
    }
    
    if (mentionTarget === "comment") {
      setNewComment(words.join(""));
    } else {
      setSubmissionDescription(words.join(""));
    }
    setShowMentions(false);
  };

  const handlePostComment = async () => {
    if (!canUpdate) {
      toast.error("You don't have permission to comment.");
      return;
    }
    if (!newComment.trim()) return;

    setIsPostingComment(true);
    try {
      const timestamp = new Date().toISOString();
      const commentString = `<b>${user?.userName || user?.email}</b>: ${newComment} <span style="font-size:0.7em;color:gray">(${ConvertDateToIST(new Date())})</span>`;

      const newCommentObj = {
        comment: commentString,
        isAdmin: user?.isAdmin || false,
        name: user?.userName || user?.email
      };

      // Normalize existing comments to objects if they are strings (migration handling)
      const normalizedOldComments = (submitData.comments || []).map(c => {
        if (typeof c === 'string') return { comment: c, isAdmin: false, name: 'System/Legacy' };
        if (typeof c === 'object' && c !== null && c.comment) return { ...c, name: c.name || 'System/Legacy' };
        return { comment: String(c), isAdmin: false, name: 'System/Legacy' };
      });

      const updatedComments = [...normalizedOldComments, newCommentObj];

      // Send the ARRAY of objects as the backend expects comments: List[CommentsObj]
      await UserTaskSubmission_comments(taskId, updatedComments);

      toast.success("Comment posted");
      setNewComment("");
      setSubmitData(prev => ({ ...prev, comments: updatedComments }));
    } catch (error) {
      console.error(error);
      toast.error("Failed to post comment");
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleSaveEditComment = async (originalIndex) => {
    if (!canUpdate) return;
    if (!editCommentText.trim()) return;
    try {
      const updatedComments = [...submitData.comments];
      const commentObj = updatedComments[originalIndex];
      
      const newCommentString = `<b>${user?.userName || user?.email}</b>: ${editCommentText} <span style="font-size:0.7em;color:gray">(${ConvertDateToIST(new Date())}) (edited)</span>`;
      
      if (typeof commentObj === 'string') {
        updatedComments[originalIndex] = {
           comment: newCommentString,
           isAdmin: user?.isAdmin || false,
           name: user?.userName || user?.email
        };
      } else {
        updatedComments[originalIndex] = {
           ...commentObj,
           comment: newCommentString,
        };
      }

      await UserTaskSubmission_comments(taskId, updatedComments);
      toast.success("Comment updated");
      setSubmitData(prev => ({ ...prev, comments: updatedComments }));
      setEditingCommentIndex(null);
      setEditCommentText("");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update comment");
    }
  };

  const handleDeleteComment = async (originalIndex) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      const updatedComments = [...submitData.comments];
      updatedComments.splice(originalIndex, 1);
      
      await UserTaskSubmission_comments(taskId, updatedComments);
      toast.success("Comment deleted");
      setSubmitData(prev => ({ ...prev, comments: updatedComments }));
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete comment");
    }
  };

  const handleRemoveSubmissionFile = (indexToRemove) => {
    setPendingSubmissionFiles(prev => prev.filter((_, i) => i !== indexToRemove));
  };

  const handleSubmitTask = async () => {
    if (isSubmittingTask) return;
    setIsSubmittingTask(true);

    try {
      const finalFileUrls = pendingSubmissionFiles.filter(item => typeof item === 'string');

      // Normalize comments for submission payload as well
      const normalizedComments = (submitData.comments || []).map(c => {
        if (typeof c === 'string') return { comment: c, isAdmin: false, name: 'System/Legacy' };
        if (typeof c === 'object' && c !== null && c.comment) return { ...c, name: c.name || 'System/Legacy' };
        return { comment: String(c), isAdmin: false, name: 'System/Legacy' };
      });

      const payload = {
        ...submitData,
        files: finalFileUrls,
        description: submissionDescription,
        spentTime: parseFloat(submissionSpentTime) || 0,
        status: submissionStatus || task.status,
        submittedDate: new Date().toISOString(),
        // Ensure comments are preserved and normalized
        comments: normalizedComments,
        aiEffort: submissionAiEffort,
        noAiReason: submissionNoAiReason,
        otherReason: submissionOtherReason,
        actualStart: submissionActualStart,
        actualEnd: submissionActualEnd
      };

      const res = await UserTaskSubmission(task.title, taskId, payload);

      if (res.status === 200 || res.status === 201) {
        toast.success("Task submitted successfully");
        setIsSubmitModalOpen(false);
        setSubmitData(prev => ({ ...prev, files: finalFileUrls }));
        getTask(); // Refresh data
      } else {
        toast.error("Submission failed");
      }
    } catch (error) {
      console.error("Submission error", error);
      toast.error(error?.message || "Error submitting task");
    } finally {
      setIsSubmittingTask(false);
    }
  };

  const handleAddSubtask = () => {
    setSubtaskForm({ title: "", status: "Todo", description: "", timeTaken: 0 });
    setEditingSubtaskIndex(null);
    setIsSubtaskModalOpen(true);
  };

  const handleEditSubtask = (index) => {
    setSubtaskForm(task.subTasks[index]);
    setEditingSubtaskIndex(index);
    setIsSubtaskModalOpen(true);
  };

  const handleDeleteSubtask = async (index) => {
    if (!window.confirm("Are you sure you want to delete this subtask?")) return;
    try {
      const newSubtasks = [...task.subTasks];
      newSubtasks.splice(index, 1);
      await UpdateTaskSubTasks(taskId, newSubtasks);
      toast.success("Subtask deleted");
      getTask();
    } catch (e) {
      toast.error("Failed to delete subtask");
    }
  };

  const handleToggleSubtaskStatus = async (index, currentStatus) => {
    // Only allow toggle if the user is assignee of subtask, creator of task, or admin
    const subtask = task.subTasks[index];
    const canToggle = user?.isAdmin || user?.email === task?.CreatedBy || user?.userName === task?.CreatedBy || user?.email === task?.assignedTo?.useremail;
    if (!canToggle) {
      toast.error("You are not authorized to update this subtask's status");
      return;
    }
    
    try {
      const newStatus = currentStatus === 'Completed' ? 'Todo' : 'Completed';
      const newSubtasks = [...task.subTasks];
      newSubtasks[index].status = newStatus;

      await UpdateTaskSubTasks(taskId, newSubtasks);
      toast.success(newStatus === 'Completed' ? "Step completed" : "Step moved back to Todo");
      getTask();
    } catch (e) {
      toast.error("Failed to update subtask status");
    }
  };


  const handleSaveSubtask = async () => {
    if (!subtaskForm.title.trim()) {
      toast.error("Subtask title is required");
      return;
    }
    try {
      const newSubtasks = task.subTasks ? [...task.subTasks] : [];
      if (editingSubtaskIndex !== null) {
        newSubtasks[editingSubtaskIndex] = subtaskForm;
      } else {
        newSubtasks.push(subtaskForm);
      }
      await UpdateTaskSubTasks(taskId, newSubtasks);
      toast.success("Subtask saved");
      setIsSubtaskModalOpen(false);
      getTask();
    } catch (e) {
      toast.error("Failed to save subtask");
    }
  };

  // Helper for status colors
  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400';
      case 'In Progress': return 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-405';
      case 'Over Due': return 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400';
      default: return 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400';
      case 'Medium': return 'bg-yellow-50 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-405';
      case 'Low': return 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400';
      default: return 'bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-300';
    }
  };

  const isImageFile = (filename) => {
    if (!filename || typeof filename !== 'string') return false;
    const clean = filename.split('?')[0].toLowerCase();
    const ext = clean.split('.').pop();
    return isImage.includes(ext);
  };

  const getCleanFileName = (fileStr) => {
    if (!fileStr) return "Attachment";
    if (typeof fileStr !== "string") return String(fileStr);
    const cleanPath = fileStr.split("?")[0];
    const basename = cleanPath.split("/").pop();
    try {
      const decoded = decodeURIComponent(basename);
      return decoded
        .replace(/^[0-9a-f]{24}_/i, '')
        .replace(/^\d+_[0-9a-f]{8}_/i, '')
        .replace(/^\d+_/, '');
    } catch (e) {
      return basename
        .replace(/^[0-9a-f]{24}_/i, '')
        .replace(/^\d+_[0-9a-f]{8}_/i, '')
        .replace(/^\d+_/, '');
    }
  };

  const getFileIcon = (filename) => {
    if (!filename || typeof filename !== 'string') return <FaFileAlt className="text-gray-500 text-base" />;
    const clean = filename.split('?')[0].toLowerCase();
    const ext = clean.split('.').pop();
    switch (ext) {
      case 'pdf': return <FaFilePdf className="text-red-500 text-base" />;
      case 'doc':
      case 'docx': return <FaFileWord className="text-blue-500 text-base" />;
      case 'xls':
      case 'xlsx': return <FaFileExcel className="text-green-500 text-base" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp': return <FaFileImage className="text-purple-500 text-base" />;
      default: return <FaFileAlt className="text-gray-500 text-base" />;
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 overflow-y-auto bg-gray-50 dark:bg-slate-950 h-full">
        <RetangleSketon SkeletonWidth="100%" SkeletonHeight="200px" />
        <div className="mt-4"><RetangleSketon SkeletonWidth="100%" SkeletonHeight="400px" /></div>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-950 h-full">
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-4 md:px-8 md:py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="w-full md:w-[70%]">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 overflow-x-auto whitespace-nowrap hide-scrollbar">
                <FaHome className="flex-shrink-0" />
                <FaChevronRight className="text-xs flex-shrink-0" />
                <span className="cursor-pointer hover:text-gray-700 dark:hover:text-gray-300" onClick={() => Navigate('/project')}>Projects</span>
                <FaChevronRight className="text-xs flex-shrink-0" />
                <span className="cursor-pointer hover:text-gray-700 dark:hover:text-gray-300" onClick={() => {
                  if (window.history.length > 1 && document.referrer.includes(window.location.host)) {
                    Navigate(-1);
                  } else {
                    Navigate('/myTasks');
                  }
                }}>Tasks</span>
                <FaChevronRight className="text-xs flex-shrink-0" />
                <span className="text-gray-900 dark:text-white font-medium">Details</span>
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white break-words">{task?.title}</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm md:text-base">Task ID: #{taskId.substring(0, 8)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full md:w-auto justify-start md:justify-end">
            <button
              onClick={() => {
                if (window.history.length > 1 && document.referrer.includes(window.location.host)) {
                  Navigate(-1);
                } else {
                  Navigate('/myTasks');
                }
              }}
              className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-800 font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-all text-sm md:text-base"
            >
              <FaArrowLeft />
              <span>Back</span>
            </button>
            {!user && (
              <button
                onClick={() => Navigate('/login', { state: { redirect: window.location.pathname } })}
                className="flex items-center gap-2 px-3 py-2 md:px-5 md:py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm text-sm md:text-base"
              >
                <FaUser />
                <span>Login to Update</span>
              </button>
            )}
            {(user?.email === task?.CreatedBy || user?.isAdmin) && (
              <button
                onClick={() => Navigate('/myTasks/edit', { state: { EditTask: task, edit: true } })}
                className="flex items-center gap-2 px-3 py-2 md:px-5 md:py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm text-sm md:text-base"
              >
                <FaEdit />
                <span>Edit</span>
              </button>
            )}
            {/* Submit Task Button for Assignee */}
            {(user?.email === task?.assignedTo?.useremail) && (
              <button
                onClick={() => {
                  setPendingSubmissionFiles(submitData?.files || []);
                  setIsSubmitModalOpen(true);
                }}
                className="flex items-center gap-2 px-3 py-2 md:px-5 md:py-2.5 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-all shadow-sm text-sm md:text-base"
              >
                <FaCheckCircle />
                <span>Submit Work</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* Left Column (Details) */}
          <div className="col-span-2 space-y-6 min-w-0">

            {/* Task Info Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6 min-w-0">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Task Information</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Details about this task</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Task Name</label>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-950/40 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FaTasks className="text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1" title={task?.title}>{task?.title}</p>
                      {/* <p className="text-xs text-gray-500">#{taskId.substring(0, 6)}</p> */}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Status</label>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${getStatusColor(task?.status)}`}>
                      <FaCircle className="text-[8px]" />
                      {task?.status}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Priority</label>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${getPriorityColor(task?.priority)}`}>
                      <FaExclamationTriangle className="text-xs" />
                      {task?.priority} Priority
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Submission Due</label>
                  <div className="flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                    <FaCalendarAlt className="text-red-400" />
                    <span className="font-bold text-red-600 dark:text-red-400">{MonthDate(task?.dueDate)}</span>
                  </div>
                </div>
              </div>

              {/* Enhanced Timeline Section */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 dark:border-slate-800 pt-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
                  <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase mb-3 flex items-center gap-2">
                    <FaClock className="text-xs" /> Planned Schedule
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Start Date:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{task?.plannedStartDate ? MonthDate(task.plannedStartDate) : 'Not set'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">End Date:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{task?.plannedEndDate ? MonthDate(task.plannedEndDate) : 'Not set'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-xl border border-green-100 dark:border-green-900/30">
                  <h4 className="text-xs font-bold text-green-700 dark:text-green-400 uppercase mb-3 flex items-center gap-2">
                    <FaCheckCircle className="text-xs" /> Actual Execution
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Started:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{task?.actualStartDate ? ConvertDateToIST(task.actualStartDate) : 'Not started'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Finished:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{task?.actualEndDate ? ConvertDateToIST(task.actualEndDate) : 'In progress'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Secondary Details Grid */}
              <div className="grid grid-cols-2 gap-6 mt-6 pt-6 border-t border-gray-100 dark:border-slate-800">
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Project</label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900 dark:text-white font-medium">{task?.project}</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Team</label>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 rounded-full text-sm font-medium">
                    <FaUsers className="text-xs" />
                    {task?.team || 'General'}
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Assigned To</label>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold border border-gray-200 dark:border-slate-800">
                      {task?.assignedTo?.userName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{task?.assignedTo?.userName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-450">{task?.assignedTo?.useremail}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Tags</label>
                  <div className="flex flex-wrap gap-1">
                    {task?.tags && task.tags.length > 0 ? (
                      task.tags.map((tag, i) => (
                        <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 rounded-md text-[10px] font-bold uppercase border border-blue-100 dark:border-blue-900/30">
                          <FaAt className="text-[8px]" />
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400 dark:text-gray-500 italic">No tags</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100 dark:border-slate-800 min-w-0">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 block">Description</label>
                <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed rich-text-content max-w-full overflow-x-auto overflow-y-auto max-h-[350px] break-words p-4 rounded-xl bg-gray-50/70 dark:bg-slate-800/40 border border-gray-200/80 dark:border-slate-800"
                  dangerouslySetInnerHTML={{
                     __html: formatRichText(task?.description?.replace(/\n/g, "<br>"))
                  }}
                  onClick={handleRichTextClick}
                />
              </div>

              {/* Real Subtasks Section */}
              <div className="mt-8 pt-8 border-t border-gray-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Project Breakdown</h3>
                    <span className="text-xs font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full border border-blue-100 dark:border-blue-900/30 uppercase">
                      {task?.subTasks?.length || 0} Steps
                    </span>
                  </div>
                  {canManageSubtasks && (
                    <button
                      onClick={handleAddSubtask}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 rounded-lg text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors border border-blue-200 dark:border-blue-900/30"
                    >
                      <FaPlus className="text-[10px]" /> Add Step
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  {task?.subTasks?.map((sub, i) => (
                    <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-gray-50 dark:bg-slate-800/40 border border-gray-200 dark:border-slate-850 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 transition-all group">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <input
                            type="checkbox"
                            checked={sub.status === 'Completed'}
                            onChange={() => handleToggleSubtaskStatus(i, sub.status)}
                            className="w-4 h-4 rounded border-gray-300 dark:border-slate-700 text-blue-600 cursor-pointer bg-white dark:bg-slate-800"
                          />
                          <span className={`text-sm font-semibold ${sub.status === 'Completed' ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-900 dark:text-white'}`}>
                            {sub.title}
                          </span>
                        </div>
                        {sub.description && (
                          <div className="mt-1 ml-6">
                            <p className="text-xs text-gray-600 dark:text-gray-400">{sub.description}</p>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-3 mt-2 ml-6">
                          {sub.timeTaken > 0 && (
                            <div className="flex items-center gap-1.5 text-orange-600 dark:text-orange-400">
                              <FaClock className="text-[10px]" />
                              <span className="text-[11px] font-bold">{sub.timeTaken}h</span>
                            </div>
                          )}
                        </div>

                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 ml-6 sm:ml-0 mt-2 sm:mt-0">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${
                          sub.status === 'Completed' ? 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400' : 
                          sub.status === 'In Progress' ? 'bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400' : 
                          'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300'
                        }`}>
                          {sub.status}
                        </span>
                        {canManageSubtasks && (
                          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEditSubtask(i)} className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-slate-800 rounded-md transition-colors" title="Edit Step">
                              <FaEdit className="text-xs" />
                            </button>
                            <button onClick={() => handleDeleteSubtask(i)} className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-slate-800 rounded-md transition-colors" title="Delete Step">
                              <FaTrash className="text-xs" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!task?.subTasks || task.subTasks.length === 0) && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic text-center py-4 bg-gray-50 dark:bg-slate-800/20 rounded-xl border border-dashed border-gray-300 dark:border-slate-800">
                      No sub-tasks defined for this project.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Submitted Work Details (Visible if submitted) */}
            {submitData.submittedDate && (
              <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-green-200 dark:border-green-900/30 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-green-700 dark:text-green-400 mb-1">Submitted Work</h2>
                    <p className="text-xs text-green-600 dark:text-green-500">
                      Submitted on {ConvertDateToIST(submitData.submittedDate)}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-950/40 rounded-lg flex items-center justify-center">
                    <FaCheckCircle className="text-green-600 dark:text-green-450 text-xl" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-100 dark:border-green-900/30">
                    <label className="text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider mb-2 block">AI Effort Details</label>
                    <div className="space-y-1 text-sm text-gray-800 dark:text-gray-300">
                      <p><span className="font-medium">Plan Effort Using AI:</span> {submitData.aiEffort || '-'}</p>
                      {submitData.aiEffort === 'No' && (
                        <p><span className="font-medium">Reason:</span> {submitData.noAiReason === 'Other' ? submitData.otherReason : submitData.noAiReason}</p>
                      )}
                    </div>
                  </div>
                  <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-100 dark:border-green-900/30">
                    <label className="text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider mb-2 block">Actual Execution</label>
                    <div className="space-y-1 text-sm text-gray-800 dark:text-gray-300">
                      <p><span className="font-medium">Actual Start:</span> {submitData.actualStart ? MonthDate(submitData.actualStart) : '-'}</p>
                      <p><span className="font-medium">Actual End:</span> {submitData.actualEnd ? MonthDate(submitData.actualEnd) : '-'}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-100 dark:border-green-900/30 mb-4 min-w-0">
                  <label className="text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider mb-2 block">Work Description</label>
                  <div
                    className="text-sm text-gray-800 dark:text-gray-300 rich-text-content max-w-full overflow-x-auto overflow-y-auto max-h-[350px] break-words"
                    dangerouslySetInnerHTML={{ __html: formatRichText(submitData.description) }}
                    onClick={handleRichTextClick}
                  />
                </div>

                {submitData.files && submitData.files.filter(f => !task?.files?.includes(f)).length > 0 && (
                  <div>
                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">Submitted Files</label>
                    <div className="space-y-2">
                      {submitData.files.filter(f => !task?.files?.includes(f)).map((file, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/40 border border-gray-200 dark:border-slate-850 rounded-lg">
                          <div className="flex items-center gap-3 min-w-0 flex-1 mr-3">
                            <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center border border-gray-200 dark:border-slate-700 shadow-sm flex-shrink-0">
                              {getFileIcon(file)}
                            </div>
                            <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate" title={file}>
                              {getCleanFileName(file)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              onClick={() => getFileUrl(file, 999 + i, submitData.fileId, 'view')}
                              className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold border border-blue-200 dark:border-blue-900/50 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                              title="View File"
                            >
                              {fileLoading.isload && fileLoading.index === 999 + i ? (
                                <FaSpinner className="animate-spin text-xs" />
                              ) : (
                                <>
                                  <FaEye className="text-xs" />
                                  <span>View</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Activity Timeline (Comments) */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6 min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Activity & Comments</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">History and updates</p>
                </div>
              </div>

              <div id="comments-thread-container" className="space-y-6 max-h-[400px] overflow-y-auto mb-4 comments-thread min-w-0 pr-1">
                {submitData.comments && submitData.comments.slice(0).reverse().map((commentObj, i) => {
                  const originalIndex = submitData.comments.length - 1 - i;
                  // Handle both string comments (legacy) and object comments (new)
                  const content = typeof commentObj === 'string' ? commentObj : commentObj.comment;
                  const isAdminComment = typeof commentObj === 'object' && commentObj.isAdmin;
                  const commentAuthor = typeof commentObj === 'object' ? commentObj.name : null;
                  const canEdit = user?.isAdmin || (commentAuthor && (commentAuthor === user?.userName || commentAuthor === user?.email));

                  return (
                    <div key={i} className="flex gap-4 min-w-0">
                      <div className="flex flex-col items-center flex-shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isAdminComment ? 'bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400' : 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'}`}>
                          <FaComment className="text-sm" />
                        </div>
                        {i !== submitData.comments.length - 1 && <div className="w-px h-full bg-gray-200 dark:bg-slate-800 mt-2"></div>}
                      </div>
                      <div className="flex-1 pb-6 min-w-0 max-w-full">
                        <div className={`border rounded-lg p-4 relative group min-w-0 overflow-hidden ${isAdminComment ? 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/30 text-gray-750 dark:text-gray-300' : 'bg-gray-50 dark:bg-slate-800/40 border-gray-200 dark:border-slate-800 text-gray-750 dark:text-gray-300'}`}>
                          <div className="flex justify-between items-start mb-2">
                            {isAdminComment && <span className="text-[10px] bg-purple-200 dark:bg-purple-900/40 text-purple-700 dark:text-purple-305 px-1.5 py-0.5 rounded font-bold uppercase inline-block">Admin</span>}
                            {canEdit && editingCommentIndex !== originalIndex && (
                              <div className="flex gap-3 absolute top-2 right-2 bg-white/50 dark:bg-slate-900/50 rounded px-1 py-0.5">
                                <button
                                  onClick={() => {
                                    setEditingCommentIndex(originalIndex);
                                    const extractedContent = content.replace(/^<b>.*?<\/b>:\s*/, '').replace(/\s*<span style="font-size:0.7em;color:gray">\(.*?\)<\/span>(\s*\(edited\))?$/, '');
                                    setEditCommentText(extractedContent);
                                  }}
                                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 bg-transparent border-0 p-1"
                                >
                                  <FaEdit className="text-xl" />
                                </button>
                                <button
                                  onClick={() => handleDeleteComment(originalIndex)}
                                  className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 bg-transparent border-0 p-1"
                                >
                                  <FaTrash className="text-xl" />
                                </button>
                              </div>
                            )}
                          </div>
                          
                          {editingCommentIndex === originalIndex ? (
                            <div className="mt-2 relative min-w-0 max-w-full overflow-hidden">
                              <RichTextEditor
                                value={editCommentText}
                                onTextChange={(e) => setEditCommentText(e.htmlValue || "")}
                                style={{ height: '100px' }}
                              />
                              <div className="flex justify-end gap-2 mt-2">
                                <button
                                  onClick={() => setEditingCommentIndex(null)}
                                  className="px-3 py-1 text-xs border border-gray-300 dark:border-slate-700 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 bg-white dark:bg-slate-900"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleSaveEditComment(originalIndex)}
                                  className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-705 dark:text-gray-300 rich-text-content mt-1 cursor-pointer max-w-full overflow-x-auto break-words" dangerouslySetInnerHTML={{ __html: formatRichText(content) }} onClick={handleRichTextClick} />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {(!submitData.comments || submitData.comments.length === 0) && (
                  <p className="text-gray-400 dark:text-gray-500 text-sm italic">No comments yet.</p>
                )}
              </div>

              {canUpdate ? (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-800 min-w-0">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-850 flex items-center justify-center text-gray-600 dark:text-gray-400 font-bold flex-shrink-0">
                      {user?.userName?.charAt(0).toUpperCase() || "U"}
                    </div>
                     <div className="flex-1 relative min-w-0 max-w-full overflow-hidden">
                      <RichTextEditor
                        value={newComment}
                        onTextChange={handleTextChange}
                        style={{ height: '120px' }}
                        placeholder="Add a comment..."
                      />
                      
                      {showMentions && allUsers.length > 0 && (
                        <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-700 z-[9999] max-h-60 overflow-y-auto ring-1 ring-black ring-opacity-5">
                          <div className="p-2 border-b border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/40 text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase flex justify-between">
                             <span>Suggestions</span>
                             {mentionSearch && <span className="text-blue-500">Searching: {mentionSearch}</span>}
                          </div>
                          {allUsers.filter(u => (u.userName || "").toLowerCase().includes(mentionSearch.toLowerCase()) || (u.email || "").toLowerCase().includes(mentionSearch.toLowerCase())).length > 0 ? (
                            allUsers.filter(u => (u.userName || "").toLowerCase().includes(mentionSearch.toLowerCase()) || (u.email || "").toLowerCase().includes(mentionSearch.toLowerCase())).map((u, i) => (
                              <div 
                                key={i} 
                                onClick={() => insertMention(u.userName)}
                                className="p-2 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer flex items-center gap-2 border-b border-gray-50 dark:border-slate-750 last:border-0 transition-colors"
                              >
                                <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center text-[10px] font-bold text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/30 text-xs">
                                  {u.userName.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0 text-left">
                                  <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{u.userName}</p>
                                  <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">{u.email}</p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-4 text-center text-xs text-gray-400 dark:text-gray-500 italic">No users found for "@{mentionSearch}"</div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-end mt-3">
                        <button
                          onClick={handlePostComment}
                          disabled={isPostingComment || !newComment.trim()}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {isPostingComment ? (
                            <>
                              <FaSpinner className="animate-spin text-sm" />
                              <span>Posting...</span>
                            </>
                          ) : (
                            "Post Comment"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-800 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">You do not have permission to comment on this task.</p>
                </div>
              )}
            </div>

            {/* Documents */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6 min-w-0">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Documents</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Attached files</p>
                </div>
              </div>

              <div className="space-y-3">
                {task?.files && task.files.length > 0 ? (
                  task.files.map((file, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/40 border border-gray-200 dark:border-slate-850 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-850 transition-all">
                      <div className="flex items-center gap-4 min-w-0 flex-1 mr-3">
                        <div className="w-12 h-12 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center flex-shrink-0 border border-gray-200 dark:border-slate-700">
                          {getFileIcon(file)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate" title={file}>{getCleanFileName(file)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => getFileUrl(file, i, task?.fileId, 'view')}
                          className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold border border-blue-200 dark:border-blue-900/50 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                          title="View File"
                        >
                          {fileLoading.isload && fileLoading.index === i ? (
                            <FaSpinner className="animate-spin text-xs" />
                          ) : (
                            <>
                              <FaEye className="text-xs" />
                              <span>View</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-450 text-sm">No documents attached.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column (Sidebar) */}
          <div className="col-span-1 space-y-6 min-w-0">

            {/* Quick Actions */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {user?.email === task?.assignedTo?.useremail && task?.status !== 'In Progress' && task?.status !== 'Completed' && (
                  <button
                    onClick={() => handleUpdateStatus("In Progress")}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-orange-50 dark:bg-orange-950/20 text-orange-700 dark:text-orange-400 rounded-lg font-medium hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-all border border-orange-100 dark:border-orange-900/30"
                  >
                    <FaClock />
                    <span>Start Working</span>
                  </button>
                )}
                {(user?.email === task?.CreatedBy || user?.isAdmin || user?.email === task?.assignedTo?.useremail) && (
                  <button
                    onClick={() => handleUpdateStatus("Completed")}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 rounded-lg font-medium hover:bg-green-100 dark:hover:bg-green-900/30 transition-all border border-green-200 dark:border-green-900/30"
                  >
                    <FaCheckCircle />
                    <span>Mark Complete</span>
                  </button>
                )}
                <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 rounded-lg font-medium hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all border border-blue-100 dark:border-blue-900/30">
                  <FaShare />
                  <span>Share Task</span>
                </button>
                {(user?.email === task?.CreatedBy || user?.isAdmin) && (
                  <button
                    onClick={() => handleUpdateStatus("Rejected")}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-lg font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-all border border-red-200 dark:border-red-900/30"
                  >
                    <FaTrash />
                    <span>Reject / Delete</span>
                  </button>
                )}
              </div>
            </div>

            {/* Estimates and Progress */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-100 dark:border-slate-800 uppercase text-xs tracking-wider">Estimates and Progress</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Work</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{task?.workEstimate || 0}h</span>
                </div>
                
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">% Complete</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {(task?.workEstimate || 0) > 0 
                      ? Math.round(((task.spentTime || 0) / (task.workEstimate || 0)) * 100) 
                      : 0}%
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Remaining work</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {Math.max(0, (task?.workEstimate || 0) - (task?.spentTime || 0))}h
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Spent time</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-blue-600 dark:text-blue-405">{task?.spentTime || 0}h</span>
                    {canEditSpentTime && (
                      <button
                        onClick={() => setIsSpentTimeModalOpen(true)}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors bg-transparent border-0"
                        title="Log spent time"
                      >
                        <FaPlus className="text-xs" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Spent Time Timeline */}
                {task?.spentTimeHistory && task.spentTimeHistory.length > 0 && (
                  <div className="pt-4 border-t border-gray-100 dark:border-slate-800 mt-4">
                    <h4 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">Time Log Timeline</h4>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {task.spentTimeHistory.slice().reverse().map((entry, idx) => (
                        <div key={idx} className="relative pl-4 border-l-2 border-blue-100 dark:border-blue-900/30 pb-2">
                          <div className="absolute -left-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-blue-400 dark:bg-blue-500 border-2 border-white dark:border-slate-900"></div>
                          <div className="flex justify-between items-start mb-0.5">
                            <span className="text-xs font-bold text-gray-900 dark:text-white">{entry.hours}h</span>
                            <span className="text-[10px] text-gray-500 dark:text-gray-400">{entry.date}</span>
                          </div>
                          {entry.comment && <p className="text-[11px] text-gray-600 dark:text-gray-400 italic">"{entry.comment}"</p>}
                          <p className="text-[9px] text-gray-400 dark:text-gray-500 mt-1">Logged by {entry.user?.split('@')[0]}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-100 dark:border-slate-800 space-y-4">
                  <div className="flex flex-col gap-1.5 p-3 bg-gray-50 dark:bg-slate-800/40 rounded-lg border border-gray-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">AI Plan Effort</span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        task?.aiEffort === 'Yes' ? 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400' : 
                        task?.aiEffort === 'Partial' ? 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-405' : 
                        'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
                      }`}>
                        {task?.aiEffort || '-'}
                      </span>
                    </div>
                  </div>

                  {task?.aiEffort && task.aiEffort !== 'Yes' && task.aiEffort !== '-' && (
                    <div className="flex flex-col gap-1.5 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-950/30">
                      <span className="text-[10px] font-bold text-red-400 dark:text-red-500 uppercase tracking-wider">Reason for {task.aiEffort} AI</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{task?.noAiReason || 'No reason provided'}</span>
                      {task?.otherReason && task?.otherReason !== '-' && (
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 italic border-l-2 border-gray-300 dark:border-slate-750 pl-2">
                          "{task.otherReason}"
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Task Progress (Mock Visual) */}

            {/* Collaborators */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Collaborators</h3>
              </div>
              <div className="space-y-3">
                {/* Assigned To */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold border border-gray-200 dark:border-slate-800">
                    {task?.assignedTo?.userName?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{task?.assignedTo?.userName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Assignee</p>
                  </div>
                  <span className="w-2 h-2 bg-green-500 rounded-full" title="Active"></span>
                </div>
                {/* Creator */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-950/40 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold border border-gray-200 dark:border-slate-800">
                    {task?.CreatedBy?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{task?.CreatedBy}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Creator</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      {/* Submit Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-slate-800 animate-fade-in mx-10">
            <div className="bg-gray-50 dark:bg-slate-850 px-6 py-4 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Submit Task Work</h3>
              <button onClick={() => setIsSubmitModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 bg-transparent border-0 cursor-pointer">
                <FaTrash className="rotate-45" /> {/* Close Icon */}
              </button>
            </div>
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Time Spent (Hours)</label>
                  <div className="relative">
                    <FaClock className="absolute left-3 top-3 text-gray-400" />
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={submissionSpentTime}
                      onChange={(e) => setSubmissionSpentTime(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      placeholder="e.g. 2.5"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Update Task Status</label>
                  <select
                    value={submissionStatus}
                    onChange={(e) => setSubmissionStatus(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  >
                    <option value="">Keep Current ({task?.status})</option>
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                </div>
              </div>
              {/* AI Progress */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-200 dark:border-slate-800 pt-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Plan Effort Using AI</label>
                  <select
                    value={submissionAiEffort}
                    onChange={(e) => setSubmissionAiEffort(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  >
                    <option value="-">-</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="Partial">Partial</option>
                  </select>
                </div>
                {submissionAiEffort === 'No' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reason for Not Using AI</label>
                    <select
                      value={submissionNoAiReason}
                      onChange={(e) => setSubmissionNoAiReason(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    >
                      <option value="-">-</option>
                      <option value="Complexity">High Complexity</option>
                      <option value="Security">Security Policy</option>
                      <option value="Accuracy">Accuracy Concerns</option>
                      <option value="Other">Other</option>
                    </select>
                    {submissionNoAiReason === 'Other' && (
                      <input
                        type="text"
                        value={submissionOtherReason}
                        onChange={(e) => setSubmissionOtherReason(e.target.value)}
                        placeholder="Specify other reason..."
                        className="w-full mt-2 px-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Actual Execution */}
              <div className="border-t border-gray-200 dark:border-slate-800 pt-6">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Actual Execution</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Actual Start</label>
                    <input
                      type="date"
                      value={submissionActualStart}
                      onChange={(e) => setSubmissionActualStart(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Actual End</label>
                    <input
                      type="date"
                      value={submissionActualEnd}
                      onChange={(e) => setSubmissionActualEnd(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-slate-800 pt-6 min-w-0">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Work Description</label>
                <div className="relative pb-10 min-w-0 max-w-full overflow-hidden">
                  <RichTextEditor
                    value={submissionDescription}
                    onTextChange={handleSubmissionDescriptionChange}
                    style={{ height: '140px' }}
                    placeholder="Describe the work done..."
                  />

                  {showMentions && mentionTarget === "submission" && allUsers.length > 0 && (
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-700 z-[9999] max-h-60 overflow-y-auto ring-1 ring-black ring-opacity-5">
                      <div className="p-2 border-b border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/40 text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase flex justify-between">
                         <span>Mentions</span>
                         {mentionSearch && <span className="text-blue-500">Searching: {mentionSearch}</span>}
                      </div>
                      {allUsers.filter(u => (u.userName || "").toLowerCase().includes(mentionSearch.toLowerCase()) || (u.email || "").toLowerCase().includes(mentionSearch.toLowerCase())).length > 0 ? (
                        allUsers.filter(u => (u.userName || "").toLowerCase().includes(mentionSearch.toLowerCase()) || (u.email || "").toLowerCase().includes(mentionSearch.toLowerCase())).map((u, i) => (
                          <div 
                            key={i} 
                            onClick={() => insertMention(u.userName)}
                            className="p-2 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer flex items-center gap-2 border-b border-gray-50 dark:border-slate-750 last:border-0 transition-colors"
                          >
                            <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center text-[10px] font-bold text-blue-600 dark:text-blue-405 border border-blue-200 dark:border-blue-900/30 text-xs">
                              {u.userName.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{u.userName}</p>
                              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">{u.email}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-xs text-gray-400 dark:text-gray-505 italic">No users found for "@{mentionSearch}"</div>
                      )}
                    </div>
                  )}
                </div>
              </div>

            <div className="border-t border-gray-200 dark:border-slate-800 pt-6">
              {pendingSubmissionFiles && pendingSubmissionFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Attached Files ({pendingSubmissionFiles.length})
                  </p>
                  <div className="max-h-36 overflow-y-auto space-y-1.5">
                    {pendingSubmissionFiles.map((item, idx) => {
                      const displayName = typeof item === "string" ? getCleanFileName(item) : `File ${idx + 1}`;

                      return (
                        <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-slate-800 rounded border border-gray-200 dark:border-slate-700 text-xs">
                          <div className="flex items-center gap-2 truncate max-w-[280px]">
                            <span className="text-gray-700 dark:text-gray-300 truncate font-medium" title={displayName}>
                              {displayName}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubmissionFile(idx)}
                            disabled={isSubmittingTask}
                            className="text-red-500 hover:text-red-700 p-1 disabled:opacity-40"
                            title="Remove attachment"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-slate-850 px-6 py-4 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="px-5 py-2.5 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-white dark:hover:bg-slate-800 transition-all bg-white dark:bg-slate-900"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitTask}
                disabled={isSubmittingTask}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmittingTask ? (
                  <>
                    <FaSpinner className="animate-spin text-sm" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  "Submit Work"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Log Spent Time Modal */}
      {isSpentTimeModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[60] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 dark:border-slate-800 animate-fade-in">
            <div className="bg-gray-50 dark:bg-slate-850 px-6 py-4 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Log Spent Time</h3>
              <button onClick={() => setIsSpentTimeModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 bg-transparent border-0 cursor-pointer">
                <FaTrash className="rotate-45" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Hours Spent</label>
                <div className="relative">
                  <FaClock className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={logSpentTimeData.hours}
                    onChange={(e) => setLogSpentTimeData({ ...logSpentTimeData, hours: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    placeholder="e.g. 2.5"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="date"
                    value={logSpentTimeData.date}
                    onChange={(e) => setLogSpentTimeData({ ...logSpentTimeData, date: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Comment/Note</label>
                <textarea
                  value={logSpentTimeData.comment}
                  onChange={(e) => setLogSpentTimeData({ ...logSpentTimeData, comment: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm min-h-[100px]"
                  placeholder="What did you work on?"
                />
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-slate-850 px-6 py-4 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setIsSpentTimeModalOpen(false)}
                className="px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-white dark:hover:bg-slate-800 transition-all bg-white dark:bg-slate-900 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleLogSpentTime}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm text-sm"
              >
                Log Time
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add/Edit Subtask Modal */}
      {isSubtaskModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[60] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 dark:border-slate-800 animate-fade-in">
            <div className="bg-gray-50 dark:bg-slate-850 px-6 py-4 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editingSubtaskIndex !== null ? 'Edit Step' : 'Add Step'}</h3>
              <button onClick={() => setIsSubtaskModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 bg-transparent border-0 cursor-pointer">
                <FaTrash className="rotate-45" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Title</label>
                <input
                  type="text"
                  value={subtaskForm.title}
                  onChange={(e) => setSubtaskForm({ ...subtaskForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="e.g., Design database schema"
                />
              </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Status</label>
                  <select
                    value={subtaskForm.status}
                    onChange={(e) => setSubtaskForm({ ...subtaskForm, status: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Time Taken (Hours)</label>
                  <div className="relative">
                    <FaClock className="absolute left-3 top-3 text-gray-400" />
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={subtaskForm.timeTaken}
                      onChange={(e) => setSubtaskForm({ ...subtaskForm, timeTaken: parseFloat(e.target.value) || 0 })}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      placeholder="e.g. 2.5"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Requirement Details</label>
                <textarea
                  value={subtaskForm.description}
                  onChange={(e) => setSubtaskForm({ ...subtaskForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm min-h-[80px]"
                  placeholder="Describe the task breakdown details..."
                />
              </div>

            </div>
            <div className="bg-gray-50 dark:bg-slate-850 px-6 py-4 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setIsSubtaskModalOpen(false)}
                className="px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-white dark:hover:bg-slate-800 transition-all bg-white dark:bg-slate-900 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSubtask}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm text-sm"
              >
                Save Step
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Gallery Modal with Next / Prev Navigation */}
      {isViewerOpen && galleryImages && galleryImages.length > 0 && (
        <div 
          className="fixed inset-0 bg-black/90 backdrop-blur-md z-[9999] flex items-center justify-center p-4 select-none animate-fade-in"
          onClick={() => setIsViewerOpen(false)}
        >
          <div 
            className="relative max-w-5xl w-full max-h-[92vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar: Counter, Prev/Next & Actions */}
            <div className="w-full flex justify-between items-center mb-3 px-2">
              <div className="flex items-center gap-2">
                <span className="text-white/90 text-xs sm:text-sm font-semibold bg-white/10 px-3 py-1.5 rounded-full border border-white/15 backdrop-blur-md">
                  {activeImageIndex + 1} / {galleryImages.length}
                </span>

                {galleryImages.length > 1 && (
                  <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-full border border-white/15 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1))}
                      className="px-3 py-1 text-xs font-medium text-white/90 hover:text-white hover:bg-white/20 rounded-full transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Previous image (Left arrow)"
                    >
                      <FaChevronLeft className="text-[10px]" /> Prev
                    </button>
                    <div className="w-px h-3.5 bg-white/20"></div>
                    <button
                      type="button"
                      onClick={() => setActiveImageIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0))}
                      className="px-3 py-1 text-xs font-medium text-white/90 hover:text-white hover:bg-white/20 rounded-full transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Next image (Right arrow)"
                    >
                      Next <FaChevronRight className="text-[10px]" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={galleryImages[activeImageIndex]}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="text-white hover:text-blue-400 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all border border-white/15"
                  title="Download Image"
                >
                  <FaDownload className="text-sm" />
                </a>
                <button 
                  onClick={() => setIsViewerOpen(false)}
                  className="text-white hover:text-red-400 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all border border-white/15 cursor-pointer"
                  title="Close (Esc)"
                >
                  <FaTimes className="text-base" />
                </button>
              </div>
            </div>

            {/* Main Image Container with Prev/Next Controls */}
            <div className="relative flex items-center justify-center w-full max-h-[75vh]">
              <img 
                src={galleryImages[activeImageIndex]} 
                alt={`Image ${activeImageIndex + 1}`} 
                className="max-w-full max-h-[72vh] object-contain rounded-xl shadow-2xl transition-all duration-200"
              />

              {/* Prev Button */}
              {galleryImages.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1));
                  }}
                  className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/70 hover:bg-black/95 text-white flex items-center justify-center transition-all shadow-2xl border border-white/30 hover:scale-110 cursor-pointer z-50 group backdrop-blur-sm"
                  title="Previous image (Left arrow)"
                >
                  <FaChevronLeft className="text-xl group-hover:-translate-x-0.5 transition-transform" />
                </button>
              )}

              {/* Next Button */}
              {galleryImages.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0));
                  }}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/70 hover:bg-black/95 text-white flex items-center justify-center transition-all shadow-2xl border border-white/30 hover:scale-110 cursor-pointer z-50 group backdrop-blur-sm"
                  title="Next image (Right arrow)"
                >
                  <FaChevronRight className="text-xl group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>

            {/* Bottom Thumbnails Strip (if multiple images) */}
            {galleryImages.length > 1 && (
              <div className="mt-3 flex items-center gap-2 overflow-x-auto max-w-full py-2 px-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/15 scrollbar-thin">
                {galleryImages.map((imgSrc, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex(idx);
                    }}
                    className={`w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer ${
                      idx === activeImageIndex
                        ? "border-blue-500 scale-105 shadow-md ring-2 ring-blue-500/50"
                        : "border-transparent opacity-50 hover:opacity-100"
                    }`}
                  >
                    <img src={imgSrc} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </main>
  );
};

export default ViewTask;
