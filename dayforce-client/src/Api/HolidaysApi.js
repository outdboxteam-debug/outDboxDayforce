import axios from "axios";
import { API_URL } from "./api";

const HOLIDAY_API_URL = API_URL + "holidays/";

const getAuthHeaders = () => ({
  Authorization: sessionStorage.getItem("token") || localStorage.getItem("token"),
});

export const get_all_holiday = async () => {
  try {
    const res = await axios.get(`${HOLIDAY_API_URL}all`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const addHoliday = async (holiday) => {
  const res = await axios.post(`${HOLIDAY_API_URL}add`, holiday, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const updateHoliday = async (holiday) => {
  const res = await axios.patch(`${HOLIDAY_API_URL}update`, holiday, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const deleteHoliday = async (date, name) => {
  const res = await axios.delete(`${HOLIDAY_API_URL}delete`, {
    params: { date, name },
    headers: getAuthHeaders(),
  });
  return res.data;
};
