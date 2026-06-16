const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/";

function joinUrl(base: string, path: string) {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

async function requestJson<TResponse, TPayload>(
  method: "POST" | "PUT",
  path: string,
  payload: TPayload
): Promise<TResponse> {
  const response = await fetch(path, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  return parseJsonResponse<TResponse>(response);
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    method: "GET",
    credentials: "include"
  });
  return parseJsonResponse<T>(response);
}

export async function apiPost<TResponse, TPayload>(
  path: string,
  payload: TPayload
): Promise<TResponse> {
  return requestJson<TResponse, TPayload>("POST", path, payload);
}

export async function apiPut<TResponse, TPayload>(
  path: string,
  payload: TPayload
): Promise<TResponse> {
  return requestJson<TResponse, TPayload>("PUT", path, payload);
}

export async function apiDelete(path: string): Promise<void> {
  const response = await fetch(path, {
    method: "DELETE",
    credentials: "include"
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
}

export async function apiGetApi<T>(pathUnderApi: string): Promise<T> {
  return apiGet<T>(joinUrl(API_BASE_URL, pathUnderApi));
}

export async function apiPostApi<TResponse, TPayload>(
  pathUnderApi: string,
  payload: TPayload
): Promise<TResponse> {
  return apiPost<TResponse, TPayload>(joinUrl(API_BASE_URL, pathUnderApi), payload);
}

export async function apiPutApi<TResponse, TPayload>(
  pathUnderApi: string,
  payload: TPayload
): Promise<TResponse> {
  return apiPut<TResponse, TPayload>(joinUrl(API_BASE_URL, pathUnderApi), payload);
}

export async function apiDeleteApi(pathUnderApi: string): Promise<void> {
  return apiDelete(joinUrl(API_BASE_URL, pathUnderApi));
}
