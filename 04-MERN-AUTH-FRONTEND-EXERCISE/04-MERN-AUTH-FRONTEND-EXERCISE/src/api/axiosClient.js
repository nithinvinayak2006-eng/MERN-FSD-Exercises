import axios from "axios";

// One axios instance. "/api" is the same on localhost (Vite proxy) and Vercel (rewrite).
const axiosClient = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

let onUnauthorized = null;

// AuthContext registers its handler here (keeps this file free of React).
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// URLs whose 401 is normal and must NOT trigger the global logout (avoids redirect loops).
const IGNORED_401 = ["/auth/login", "/auth/register", "/auth/logout"];

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const config = error.config || {};
    const url = config.url || "";
    const ignored =
      config.skipAuthInterceptor === true ||
      IGNORED_401.some((path) => url.startsWith(path));

    if (status === 401 && !ignored && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
