const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/";

type HttpMethod = "POST" | "PUT" | "DELETE";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message = `Request failed: ${status}`) {
    super(message);
    this.status = status;
  }
}

function joinUrl(base: string, path: string) {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}

function getCookie(name: string) {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  let data: { detail?: string } | null = null;

  if (text) {
    try {
      data = JSON.parse(text) as { detail?: string };
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, data?.detail ?? `Request failed: ${response.status}`);
  }

  return data as T;
}

async function ensureCsrfToken() {
  const existingToken = getCookie("csrftoken");
  if (existingToken) {
    return existingToken;
  }

  const response = await fetch(joinUrl(API_BASE_URL, "auth/csrf/"), {
    method: "GET",
    credentials: "include"
  });
  const data = await parseJsonResponse<{ csrftoken: string }>(response);
  return data.csrftoken;
}

async function requestJson<TResponse, TPayload>(
  method: HttpMethod,
  path: string,
  payload?: TPayload
): Promise<TResponse> {
  const csrfToken = await ensureCsrfToken();
  const response = await fetch(path, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken
    },
    body: payload === undefined ? undefined : JSON.stringify(payload)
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
  await requestJson<void, undefined>("DELETE", path);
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
