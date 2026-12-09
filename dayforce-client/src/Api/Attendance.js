import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { API_URL } from "./api";
const ATTENDANCE_API_URL = API_URL + "Attendance/";

export const getAttendance = async (page) => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.get(`${ATTENDANCE_API_URL}${page}`)
    res = await res.data
    return res;
}
export const CheckIn = async () => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.patch(`${ATTENDANCE_API_URL}checkin`)
    res = await res.data
    return res;
}
export const CheckOut = async () => {
    const token = sessionStorage.getItem('token');
    axios.defaults.headers.common['Authorization'] = token
    let res = await axios.patch(`${ATTENDANCE_API_URL}checkout`)
    res = await res.data
    return res;
}
export const getAttendanceBySearch=async (page,filters) =>{
    const token = sessionStorage.getItem('token');
    
    axios.defaults.headers.common['Authorization'] = token
    const res = await axios.get(
        `${ATTENDANCE_API_URL}search/${page}?input=${filters.search || ''}&Date=${filters.Date || ''}&startDate=${filters.startDate || ''}&endDate=${filters.endDate || ''}`,
        {
          headers: {
            Authorization: token
          }
        }
      );
      
    return res.data
    
}



export  const exportToExcel = (data,sheetName) => {
    // Convert data to worksheet
    const ws = XLSX.utils.json_to_sheet(data);

    // Create a new workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Write and download file
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const dataBlob = new Blob([excelBuffer], { type: "application/octet-stream" });

    saveAs(dataBlob, `${sheetName}.xlsx`);
  };

export const updateAttendanceAdmin = async (attendanceId, payload) => {
    const token = sessionStorage.getItem('token');
    const res = await axios.patch(`${ATTENDANCE_API_URL}${attendanceId}`, payload, {
        headers: { Authorization: token }
    });
    return res.data;
};

export const deleteAttendanceAdmin = async (attendanceId) => {
    const token = sessionStorage.getItem('token');
    const res = await axios.delete(`${ATTENDANCE_API_URL}${attendanceId}`, {
        headers: { Authorization: token }
    });
    return res.data;
};

export const bulkDeleteAttendanceAdmin = async (ids) => {
    const token = sessionStorage.getItem('token');
    const res = await axios.post(`${ATTENDANCE_API_URL}bulk-delete`, { ids }, {
        headers: { Authorization: token }
    });
    return res.data;
};
