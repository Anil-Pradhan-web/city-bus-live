import axios from "axios";
import { API_BASE_URL } from "../config/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export const getRoutes = async () => {
  const response = await apiClient.get("/routes/");
  return response.data;
};

export const getRouteByBus = async (busNo) => {
  const response = await apiClient.get(`/routes/${busNo}/`);
  return response.data;
};

export const planTrip = async (fromStop, toStop) => {
  const response = await apiClient.get(`/routes/plan/?from=${fromStop}&to=${toStop}`);
  return response.data;
};

export const searchSuggestions = async (query, type = "all") => {
  try {
    const response = await apiClient.get(`${API_BASE_URL}/routes/search/`, {
      params: { q: query, type }
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    return [];
  }
};
