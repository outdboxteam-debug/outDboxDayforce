import axios from 'axios'
import { API_URL } from './api'

const getToken = () => {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
}

const getAuthHeader = () => {
    const token = getToken();
    return {
        headers: {
            'Authorization': token
        }
    }
}

export const getLeaveStats = async (role = 'Employee', targetEmail = '') => {
    try {
        const url = targetEmail ? `${API_URL}leave/stats?role=${role}&targetEmail=${targetEmail}` : `${API_URL}leave/stats?role=${role}`
        const response = await axios.get(url, getAuthHeader())
        return response.data
    } catch (error) {
        console.error("Error fetching leave stats:", error);
        throw error;
    }
}

export const getLeaveAnalytics = async (role = 'Employee', targetEmail = '') => {
    try {
        const url = targetEmail ? `${API_URL}leave/analytics?role=${role}&targetEmail=${targetEmail}` : `${API_URL}leave/analytics?role=${role}`
        const response = await axios.get(url, getAuthHeader())
        return response.data
    } catch (error) {
        console.error("Error fetching leave analytics:", error);
        throw error;
    }
}

export const getLeaveRequests = async (role = 'Admin', startDate = '', endDate = '', targetEmail = '') => {
    try {
        const url = targetEmail 
            ? `${API_URL}leave/requests?role=${role}&startDate=${startDate}&endDate=${endDate}&targetEmail=${targetEmail}` 
            : `${API_URL}leave/requests?role=${role}&startDate=${startDate}&endDate=${endDate}`
        const response = await axios.get(url, getAuthHeader())
        return response.data
    } catch (error) {
        console.error("Error fetching leave requests:", error);
        throw error;
    }
}


export const updateLeaveStatus = async (id, status) => {
    try {
        const response = await axios.put(`${API_URL}leave/requests/${id}`, { status }, getAuthHeader())
        return response.data
    } catch (error) {
        console.error("Error updating leave status:", error);
        throw error;
    }
}

export const submitLeaveRequest = async (data) => {
    try {
        const response = await axios.post(`${API_URL}leave/request`, data, getAuthHeader())
        return response.data
    } catch (error) {
        console.error("Error submitting leave request:", error);
        throw error;
    }
}
