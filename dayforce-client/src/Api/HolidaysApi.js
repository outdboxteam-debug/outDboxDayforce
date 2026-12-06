import axios from "axios"
import { API_URL } from "./api";
const HOLIDAY_API_URL = API_URL + "holidays/";


export const get_all_holiday = async () => {
    try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        let res = await axios.get(`${HOLIDAY_API_URL}all`, {
            headers: {
                Authorization: token
            }
        })
        return res.data
    } catch (error) {
        console.log(error)
    }
}
