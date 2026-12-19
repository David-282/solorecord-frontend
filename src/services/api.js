import { common } from '../strings';

const BASE = '/api/v1';
const SESSION_KEY = 'solorecord.session';

export const SIGNED_OUT_EVENT = 'solorecord:signed-out';

// Reads the expiry (seconds since the epoch) from a JWT without verifying it.
// The server still verifies every token, this only saves a request we know will fail.
function tokenExpiry(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).exp ?? null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const exp = tokenExpiry(token);
  return exp !== null && exp * 1000 <= Date.now();
}

// The saved session, or null when there is none or its token has expired.
export function getSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (session?.token && isTokenExpired(session.token)) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export class ApiError extends Error {
  // fieldErrors is the backend's { field: message } map from a failed validation, or null.
  constructor(status, message, fieldErrors = null) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Calls the SoloRecord API. Sends the bearer token when signed in.
 * The backend returns plain-text errors for some failures and JSON for others,
 * so both are handled here and surfaced as ApiError.message.
 */
export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const session = getSession();
  if (auth && !session) {
    // The saved token has expired (or was cleared) since the page loaded.
    window.dispatchEvent(new Event(SIGNED_OUT_EVENT));
    throw new ApiError(401, common.sessionExpired);
  }
  if (auth && session?.token) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, common.networkError);
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const message =
      typeof data === 'string'
        ? data
        : data?.message || data?.error || common.fallbackError;
    if (res.status === 401 && auth && session) {
      clearSession();
      window.dispatchEvent(new Event(SIGNED_OUT_EVENT));
    }
    const fieldErrors =
      data && typeof data === 'object' && data.errors && typeof data.errors === 'object' ? data.errors : null;
    throw new ApiError(res.status, message, fieldErrors);
  }
  return data;
}
