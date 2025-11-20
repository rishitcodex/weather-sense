import axios from "axios";

const api = axios.create({
  baseURL: "http://weather_api_gateway:4000/api", // ✅ correct container name + port
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

export default api;
