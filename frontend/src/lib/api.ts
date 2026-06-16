const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/";

function joinUrl(base: string, path: string) {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    method: "GET",
    credentials: "include"
  });
  if (!response.ok) {
    throw new Error(`GET ${path} failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function apiGetApi<T>(pathUnderApi: string): Promise<T> {
  const url = joinUrl(API_BASE_URL, pathUnderApi);
  return apiGet<T>(url);
}
