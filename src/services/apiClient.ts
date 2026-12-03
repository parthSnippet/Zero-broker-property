import { handleStaticApiRequest } from './staticApiFallback';

// In-memory token store only — never persisted in localStorage or sessionStorage
let inMemoryAccessToken: string | null = null;
let inMemoryMobileVerificationToken: string | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setMobileVerificationToken(token: string | null): void {
  inMemoryMobileVerificationToken = token;
}

export function getMobileVerificationToken(): string | null {
  return inMemoryMobileVerificationToken;
}

export interface ApiResponse<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
  networkError?: boolean;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export async function apiRequest<T = Record<string, unknown>>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
  } = {}
): Promise<ApiResponse<T>> {
  const method = options.method || 'GET';
  const targetUrl = API_BASE_URL && path.startsWith('/') ? `${API_BASE_URL}${path}` : path;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (inMemoryAccessToken) {
    headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }

  try {
    const response = await fetch(targetUrl, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.toLowerCase().includes('application/json');

    // When deployed statically (e.g., Netlify dist/ upload without Express backend),
    // /api/* requests either 404/405 or return index.html (non-JSON). Fall back cleanly.
    if (!isJson && path.startsWith('/api/')) {
      return handleStaticApiRequest<T>(path, method, options.body, inMemoryAccessToken);
    }

    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = (await response.json()) as Record<string, unknown>;
    } catch {
      parsed = null;
    }

    if (!parsed && path.startsWith('/api/') && (response.status === 404 || response.status === 405)) {
      return handleStaticApiRequest<T>(path, method, options.body, inMemoryAccessToken);
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data: (parsed as T) ?? undefined,
        error:
          typeof parsed?.error === 'string'
            ? parsed.error
            : `Request rejected by server (${response.status}).`,
        fieldErrors:
          parsed?.fieldErrors && typeof parsed.fieldErrors === 'object'
            ? (parsed.fieldErrors as Record<string, string>)
            : undefined,
      };
    }

    return {
      ok: true,
      status: response.status,
      data: (parsed as T) ?? ({} as T),
    };
  } catch {
    if (path.startsWith('/api/')) {
      return handleStaticApiRequest<T>(path, method, options.body, inMemoryAccessToken);
    }
    return {
      ok: false,
      status: 0,
      networkError: true,
      error: 'Unable to reach the validation server. Please try again.',
    };
  }
}
