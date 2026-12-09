import axios from "axios";
import { API_URL } from "./api";
import { decodeAuthToken } from "../utils/authToken";
const AUTH_API_URL = API_URL + "users/"

// Helper to get token from local or session storage
const getToken = () => {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
}

export const UserRegister = async (newUser) => {
    try {
        const response = await axios.post(`${AUTH_API_URL}register`, newUser);
        return {
            status: response.status,
            message: response.data.message,
        };

    } catch (error) {
        console.log(error)
        return {
            message: error.response.data.error,
            status: error.status
        };
    }
};

export const UserLogin = async (email, password, rememberMe = false) => {
    try {
        const response = await axios.post(`${AUTH_API_URL}login`, { email, password });
        const token = response.data?.token;
        const decodedToken = decodeAuthToken(token);
        if (!decodedToken || !Number.isFinite(decodedToken.exp) || Date.now() >= decodedToken.exp * 1000) {
            return {
                status: 502,
                message: response.data?.error || "The server returned an invalid login token.",
            };
        }

        window.localStorage.setItem('password', password)
        window.localStorage.setItem('userData', JSON.stringify(response.data.user));

        if (rememberMe) {
            localStorage.setItem('token', token);
            sessionStorage.removeItem('token'); // Clear session if existing
        } else {
            sessionStorage.setItem('token', token);
            localStorage.removeItem('token'); // Clear local if existing
        }

        return {
            status: response.status,
            message: response.data.message,
        };

    } catch (error) {
        return {
            message: error.response?.data?.error || "Login Failed",
            status: 500,
        };
    }
};

export const GetAllUsers = async () => {
    try {
        const token = getToken();
        axios.defaults.headers.common['Authorization'] = token
        const response = await axios.get(`${AUTH_API_URL}all`);
        return response.data
    } catch (error) {
        console.error("Failed to fetch users", error)
        const message = error.response?.data?.error || error.message || "Failed to fetch users"
        return {
            status: error.response?.status || 0,
            message,
            error: message,
        };
    }
}


export const UpdateUserDetail = async (userDetails) => {
    const token = getToken();
    axios.defaults.headers.common['Authorization'] = token
    const res = await axios.patch(AUTH_API_URL, {
        basicInfo: userDetails.BasicInfoformData,
        addressInfo: userDetails.AddressformData,
        EmployeeInfo: userDetails.EmplInfoformData

    })
    return {
        status: res.status,
        message: res.data.message
    }
}

export const GetUsers = async () => {
    try {
        const token = getToken();
        axios.defaults.headers.common['Authorization'] = token
        const response = await axios.get(`${AUTH_API_URL}`);
        return response.data
    } catch (error) {
        return {
            status: error.status,
            message: error.response.data.error,
            error: error.message,
        };
    }
}
export const GetUsersByemail = async (email) => {
    try {
        const token = getToken();
        axios.defaults.headers.common['Authorization'] = token
        const response = await axios.get(`${AUTH_API_URL}email/${email}`);
        return response.data.userName
    } catch (error) {
        return {
            status: error.status,
            message: error.response.data.error,
            error: error.message,
        };
    }
}

export const ChangeUserPassword = async (Auth) => {
    try {
        const response = await axios.patch(`${AUTH_API_URL}changepassword`, Auth);
        return {
            status: response.status,
            message: response.data.message
        }
    } catch (error) {
        return {
            message: error.response.data.error,
            status: error.status
        };
    }
}

export const RequestPasswordReset = async (email) => {
    try {
        const response = await axios.post(`${AUTH_API_URL}forgot-password`, { email });
        return {
            status: response.status,
            message: response.data.message,
            remaining_today: response.data.remaining_today,
        };
    } catch (error) {
        return {
            status: error.response?.status || 500,
            message: error.response?.data?.error || "Failed to send reset email",
        };
    }
}

export const ResetPasswordWithToken = async (token, password) => {
    try {
        const response = await axios.post(`${AUTH_API_URL}reset-password`, {
            token,
            password,
            newPassword: password,
        });
        return {
            status: response.status,
            message: response.data.message,
        };
    } catch (error) {
        return {
            status: error.response?.status || 500,
            message: error.response?.data?.error || "Failed to reset password",
        };
    }
}

export const Logout = () => {
    window.localStorage.removeItem("userData");
    sessionStorage.removeItem('token')
    window.localStorage.removeItem('token') // Also clear local token
    window.localStorage.removeItem('password')
    window.localStorage.removeItem('distinct_projects')
    window.localStorage.removeItem('ProfileImageId')
}

export const updateUserStatusAdmin = async (userId, isDisabled) => {
    const token = sessionStorage.getItem('token') || window.localStorage.getItem('token');
    const res = await axios.patch(
        `${AUTH_API_URL}admin/${userId}/status`,
        { isDisabled },
        { headers: { Authorization: token } }
    );
    return res.data;
};

export const updateUserRoleAdmin = async (userId, isAdmin) => {
    const token = sessionStorage.getItem('token') || window.localStorage.getItem('token');
    const res = await axios.patch(
        `${AUTH_API_URL}admin/${userId}/role`,
        { isAdmin },
        { headers: { Authorization: token } }
    );
    return res.data;
};
