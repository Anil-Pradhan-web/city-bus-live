import axios from "axios";
import { API_BASE_URL } from "../config/api";

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const login = async (username, password) => {
    const response = await apiClient.post("/users/login/", { username, password });
    if (response.data.access) {
        localStorage.setItem("accessToken", response.data.access);
        localStorage.setItem("refreshToken", response.data.refresh);
        localStorage.setItem("username", username);
    }
    return response.data;
};

export const register = async (username, email, password) => {
    const response = await apiClient.post("/users/register/", { username, email, password });
    return response.data;
};

export const getProfile = async () => {
    const response = await apiClient.get("/users/profile/");
    return response.data;
};

export const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("username");
};

export const getFavorites = async () => {
    const response = await apiClient.get("/users/favorites/");
    return response.data;
};

export const addFavorite = async (routeId) => {
    const response = await apiClient.post("/users/favorites/", { route: routeId });
    return response.data;
};

export const deleteFavorite = async (id) => {
    await apiClient.delete(`/users/favorites/${id}/`);
};
