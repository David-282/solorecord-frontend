import { request } from './api';

// Returns { profileComplete }. Patients can call this before finishing their profile.
export const getProfileStatus = () => request('/patients/profile-status');

// One time only. gender is MALE, FEMALE or OTHER, dateOfBirth is YYYY-MM-DD. Answers with plain text.
export const completeProfile = ({ nationalId, dateOfBirth, gender, address }) =>
  request('/patients/complete-profile', { method: 'POST', body: { nationalId, dateOfBirth, gender, address } });

// Every access grant the patient has, in any status:
// [{ grantId, status, createdAt, doctorName, facilityName, ... }]. status is PENDING, GRANTED, DENIED or REVOKED.
export const getGrants = () => request('/access-grants');

// Approve and deny only work on a PENDING grant, revoke only on a GRANTED one. All answer 204.
export const approveGrant = (id) => request(`/access-grants/${id}/approve`, { method: 'PATCH' });
export const denyGrant = (id) => request(`/access-grants/${id}/deny`, { method: 'PATCH' });
export const revokeGrant = (id) => request(`/access-grants/${id}/revoke`, { method: 'PATCH' });
