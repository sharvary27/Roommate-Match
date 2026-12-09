import { tokens } from './tokens';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// Routes that must NOT trigger an automatic refresh
const NO_REFRESH = ['/auth/login', '/auth/signup', '/auth/verify', '/auth/resend', '/auth/refresh', '/auth/logout'];

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Called when refresh fails → AuthContext switches to "signed out"
let onSignedOut = () => {};
export const setOnSignedOut = (fn: () => void) => {
  onSignedOut = fn;
};

// Only ONE refresh at a time, even if 5 requests get a 401 together
let refreshing: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  const refreshToken = await tokens.getRefresh();
  if (!refreshToken) return false;

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    await tokens.clear();
    return false;
  }
  await tokens.save(await res.json());
  return true;
}

export async function api<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown } = {},
  canRetry = true,
): Promise<T> {
  const accessToken = await tokens.getAccess();

  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  // Access token expired → refresh once → retry the original request
  if (res.status === 401 && canRetry && !NO_REFRESH.includes(path)) {
    refreshing ??= refreshTokens().finally(() => (refreshing = null));
    if (await refreshing) return api<T>(path, options, false);
    onSignedOut();
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Nest sends message as a string, or as a list of strings for validation errors
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    throw new ApiError(res.status, message ?? 'Something went wrong');
  }
  return data as T;
}