export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");

export function apiFetch(path: string, init: RequestInit = {}) {
  if (!API_BASE_URL) throw new Error("Für Community-Funktionen ist kein Backend konfiguriert.");
  const headers = new Headers(init.headers);
  if (typeof window !== "undefined") {
    const token = window.sessionStorage.getItem("chessverse-token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(`${API_BASE_URL}/api${path}`, { ...init, headers });
}
