import axios from "axios"
import { API_URL } from "./api";
const FILES_API_URL = API_URL + "files/"; 

export const Add_file = async (fileId, linksOrFormData, taskname) => {
    try {
        const token = sessionStorage.getItem('token');
        axios.defaults.headers.common['Authorization'] = token;
        if (Array.isArray(linksOrFormData)) {
            return await axios.post(`${FILES_API_URL}links/${fileId}/${taskname}`, { links: linksOrFormData });
        }
        throw new Error("Binary file upload is disabled. Please submit links/URLs only.");
    } catch (error) {
        console.log(error);
    }
};
export const getFile_by_id =async (fileId) =>{
    try {
        const token = sessionStorage.getItem('token');
        axios.defaults.headers.common['Authorization'] = token
        const res = await axios.get(`${FILES_API_URL}${fileId}`)
        return await res.data.files

    } catch (error) {
        console.log(error)
    }
}
export const getFile_by_filename =async (filename) =>{
    try {
        const token = sessionStorage.getItem('token');
        axios.defaults.headers.common['Authorization'] = token
        const res = await axios.get(`${FILES_API_URL}filename/${filename}`,{
            responseType: "blob",})
        return await res.data

    } catch (error) {
        console.log(error)
    }
}
export const getFilesUploadedByUser=async (page) =>{
    try {
        const token = sessionStorage.getItem('token');
        axios.defaults.headers.common['Authorization'] = token
        const res = await axios.get(`${FILES_API_URL}userfile/${page}`)
        return await res.data

    } catch (error) {
        console.log(error)
    }
}

export const getFilesBySearch=async (page,filters) =>{
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.get(`${FILES_API_URL}search/${page}?input=${filters.search}&Date=${filters.Date}`)
    return res.data
}
