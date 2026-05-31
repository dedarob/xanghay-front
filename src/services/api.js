import { decrementLoading, incrementLoading } from "./loadingService";

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_KEY,
});

api.interceptors.request.use(
  (config) => {
    incrementLoading();
    return config;
  },
  (error) => {
    decrementLoading();
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    decrementLoading();
    return response;
  },
  (error) => {
    decrementLoading();
    return Promise.reject(error);
  },
);

export default api;
