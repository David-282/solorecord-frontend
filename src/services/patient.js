import { request } from './api';

// Returns { profileComplete }. Patients can call this before finishing their profile.
export const getProfileStatus = () => request('/patients/profile-status');

// One time only. gender is MALE, FEMALE or OTHER, dateOfBirth is YYYY-MM-DD. Answers with plain text.
export const completeProfile = ({ nationalId, dateOfBirth, gender, address }) =>
  request('/patients/complete-profile', { method: 'POST', body: { nationalId, dateOfBirth, gender, address } });
