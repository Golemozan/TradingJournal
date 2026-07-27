import axios from "axios";

// 127.0.0.1 yerine "localhost" kullanılırsa Windows'ta IPv6 önce denenip
// zaman aşımına uğrar, sonra IPv4'e düşer — her istek gecikir.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:5000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 8000,
});

/**
 * ASP.NET ValidationProblemDetails icinden okunabilir bir mesaj cikarir.
 *
 * Sunucu "Giriş fiyatı 0'dan büyük olmalı." gibi alan bazli mesajlar donuyordu
 * ama arayuz hepsini yutup "tekrar dene" diyordu; kullanici hangi alani
 * duzeltecegini bilmeden ayni formu tekrar gonderiyordu.
 */
export function describeApiError(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;

  if (error.code === "ECONNABORTED" || !error.response) {
    return "Sunucuya ulaşılamadı. Backend'in çalıştığından emin ol.";
  }

  const data = error.response.data as
    | { errors?: Record<string, string[] | string>; title?: string; detail?: string }
    | undefined;

  const fieldMessages = Object.values(data?.errors ?? {})
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((m): m is string => typeof m === "string" && m.trim() !== "");

  if (fieldMessages.length > 0) return fieldMessages.join(" ");

  return data?.detail || data?.title || fallback;
}

export default api;
