import axios from "axios";

// 127.0.0.1 yerine "localhost" kullanılırsa Windows'ta IPv6 önce denenip
// zaman aşımına uğrar, sonra IPv4'e düşer — her istek gecikir.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:5000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 8000,
});

export default api;
