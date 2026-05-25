import { decrementLoading, incrementLoading } from "./loadingService";

import axios from "axios";

axios.interceptors.request.use(
  (config) => {
    incrementLoading();
    return config;
  },
  (error) => {
    decrementLoading();
    return Promise.reject(error);
  },
);

axios.interceptors.response.use(
  (response) => {
    decrementLoading();
    return response;
  },
  (error) => {
    decrementLoading();
    return Promise.reject(error);
  },
);

export default axios;
