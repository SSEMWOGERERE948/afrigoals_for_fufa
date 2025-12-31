import axios from "axios";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export const AxiosInstance = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

// ✅ REQUEST INTERCEPTOR: Attach JWT token to every request
AxiosInstance.interceptors.request.use(
  (config) => {
    // Only access localStorage in the browser
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ✅ RESPONSE INTERCEPTOR: Handle 401 errors globally
AxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only handle in browser context
      if (typeof window !== "undefined") {
        console.error("Unauthorized - clearing auth data");

        // Clear all auth data
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        document.cookie = "role=; path=/; max-age=0";

        // Redirect to login if not already there
        if (!window.location.pathname.includes("/login")) {
          window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  },
);
