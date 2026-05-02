import axios from "axios";
import { useStateContext } from "./context/ContextProvider.jsx";

const apiUrl = process.env.REACT_APP_API_URL;

const axiosClient = axios.create({
  baseURL: `${apiUrl}/api`
})
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('ACCESS_TOKEN');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
})

axiosClient.interceptors.response.use((response) => {
  return response
}, (error) => {
  const { response } = error;
  if (response.status === 401) {
    localStorage.removeItem('ACCESS_TOKEN')
    window.location.reload();
  } else if (response.status === 404) {

  }

  throw error;
})

export default axiosClient