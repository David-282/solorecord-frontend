import { request } from './api';

// Doctors and lab technicians. Uses the caller's own facility.

// Finds a patient by national ID and date of birth (YYYY-MM-DD).
// Returns { patientId, name }. The name is masked until the patient approves access.
// Answers 404 for no match and 429 after too many attempts.
export const lookupPatient = ({ nationalId, dateOfBirth }) =>
  request('/patients/lookup', { method: 'POST', body: { nationalId, dateOfBirth } });
