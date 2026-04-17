const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

export type ApiError = {
  error?: string;
  details?: Array<{ field: string; message: string }>;
};

async function parseJsonSafe(response: Response) {
  const text = await response.text();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    credentials: 'include',
  });

  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw body as ApiError;
  }

  return body as T;
}

export async function apiMutation<T>(
  path: string,
  method: 'POST' | 'DELETE',
  csrfToken: string,
  data?: unknown,
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-csrf-token': csrfToken,
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw body as ApiError;
  }

  return body as T;
}
