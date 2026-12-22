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

// Patient sign-up. Returns { message, email }. The API emails a 6-digit code to verify the address.
// The password field is called rawPassword on the API.
export function register({ fullName, email, password, phoneNumber }) {
  return request('/auth/register', {
    method: 'POST',
    body: { fullName, email, rawPassword: password, phoneNumber },
    auth: false,
  });
}

// otp is the 6-digit code. Answers { message } once the account is verified.
export function verifyOtp(email, otp) {
  return request('/auth/verify-otp', { method: 'POST', body: { email, otp }, auth: false });
}

// Sends a new sign-up code. The answer is generic whether or not the email is awaiting verification,
// and it is rate limited (429 when asked too often).
export function resendOtp(email) {
  return request('/auth/resend-otp', { method: 'POST', body: { email }, auth: false });
}
