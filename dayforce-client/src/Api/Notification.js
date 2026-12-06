import axios from 'axios';
import { API_URL } from './api';

export const getNotifications = async () => {
    try {
        const response = await axios.get(`${API_URL}notifications/`, {
            headers: {
                Authorization: `${sessionStorage.getItem("token") || localStorage.getItem("token")}`
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return { notifications: [] };
    }
};

export const markAsRead = async (id) => {
    try {
        await axios.patch(`${API_URL}notifications/${id}/read`, {}, {
            headers: {
                Authorization: `${sessionStorage.getItem("token") || localStorage.getItem("token")}`
            }
        });
    } catch (error) {
        console.error("Error marking notification as read:", error);
    }
};

export const markAllAsRead = async () => {
    try {
        await axios.patch(`${API_URL}notifications/read-all`, {}, {
            headers: {
                Authorization: `${sessionStorage.getItem("token") || localStorage.getItem("token")}`
            }
        });
    } catch (error) {
        console.error("Error marking all as read:", error);
    }
};
