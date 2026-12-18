import axios from "axios";

// One axios instance. Same relative path locally (Vite proxy) and in production (Vercel rewrite).
const axiosClient = axios.create({ baseURL: "/api" });

let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

axiosClient.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || "";
    // 401 from any call except the login/register/me calls means the session ended
    const isAuthCall = /^\/auth\/(login|register|me)/.test(url);
    if (error.response?.status === 401 && !isAuthCall && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

// Turns any axios error into { status, message, errors } exactly as the backend sent it.
export const parseError = (error) => {
  if (error.response) {
    const data = error.response.data || {};
    return {
      status: error.response.status,
      message: data.message || "Something went wrong. Please try again.",
      errors: Array.isArray(data.errors) ? data.errors : [],
    };
  }
  return { status: 0, message: "Cannot reach the server. Please try again.", errors: [] };
};

export default axiosClient;
