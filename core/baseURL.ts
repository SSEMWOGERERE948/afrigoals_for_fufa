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
