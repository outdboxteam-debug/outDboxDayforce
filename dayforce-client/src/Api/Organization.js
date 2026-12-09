import axios from "axios";
import { API_URL } from "./api";

const getAuthHeaders = () => ({
  Authorization: sessionStorage.getItem("token"),
});

export const getProjects = async () => {
  const res = await axios.get(`${API_URL}projects`, { headers: getAuthHeaders() });
  return res.data?.projects || [];
};

export const createProject = async (name, description = "") => {
  const res = await axios.post(
    `${API_URL}projects`,
    { name, description },
    { headers: getAuthHeaders() }
  );
  return res.data;
};

export const deleteProject = async (projectId) => {
  const res = await axios.delete(`${API_URL}projects/${projectId}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const getTeams = async () => {
  const res = await axios.get(`${API_URL}teams`, { headers: getAuthHeaders() });
  return res.data?.teams || [];
};

export const createTeam = async (name, description = "", members = []) => {
  const res = await axios.post(
    `${API_URL}teams`,
    { name, description, members },
    { headers: getAuthHeaders() }
  );
  return res.data;
};

export const deleteTeam = async (teamId) => {
  const res = await axios.delete(`${API_URL}teams/${teamId}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};
