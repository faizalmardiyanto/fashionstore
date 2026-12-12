const API_BASE = '/api/v1';

export class ApiError extends Error {
  status: number;
  errorCode?: string;
  details?: unknown;

  constructor(message: string, status: number, errorCode?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.details = details;
  }
}

export function getToken(): string | null {
  return localStorage.getItem('fs_token');
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem('fs_token', token);
  } else {
    localStorage.removeItem('fs_token');
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T; message: string; meta?: { page: number; limit: number; total: number; totalPages: number } }> {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({
    success: false,
    message: 'Respons server tidak valid',
  }));

  if (!res.ok || !payload.success) {
    throw new ApiError(
      payload.message || 'Terjadi kesalahan permintaan',
      res.status,
      payload.errorCode,
      payload.details
    );
  }

  return payload;
}
