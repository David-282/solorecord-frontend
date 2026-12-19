import { request } from './api';

// Returns { token, role, userId, email, fullName, facilityId, facilityName }
// facilityId and facilityName are null for patients and the super admin.
export function login(email, password) {
  return request('/auth/login', { method: 'POST', body: { email, password }, auth: false });
}

// The signed-in user's own details: { id, fullName, email, role, status, facilityId, facilityName }
export const getCurrentUser = () => request('/users/me');

// The API answers with a generic message whether or not the email is awaiting activation.
export function requestActivationCode(email) {
  return request('/auth/activation/request-code', { method: 'POST', body: { email }, auth: false });
}

// Succeeds with an empty response (204).
export function activateAccount({ email, otp, password }) {
  return request('/auth/activation/activate', { method: 'POST', body: { email, otp, password }, auth: false });
}
