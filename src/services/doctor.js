import { request } from './api';

// Doctor only. Everything works on the doctor's own facility.

// Finds a patient by national ID and date of birth (YYYY-MM-DD).
// Returns { patientId, name }. The name is masked until the patient approves access.
// Answers 404 for no match and 429 after too many attempts.
export const lookupPatient = ({ nationalId, dateOfBirth }) =>
  request('/patients/lookup', { method: 'POST', body: { nationalId, dateOfBirth } });

// Asks the patient for access. Answers 201 with the grant, or 409 if one is already pending or granted.
export const requestAccess = (patientId) => request('/access-grants', { method: 'POST', body: { patientId } });

// Every access request this doctor has made, in any status:
// [{ grantId, patientId, status, createdAt, patientName, facilityName, ... }]
// patientName is masked unless the status is GRANTED.
export const getMyGrants = () => request('/access-grants/mine');

// Completed results sent to this doctor, newest first. status is UNREVIEWED or REVIEWED, or leave it out for both.
// Only patients the doctor still has access to are included.
export const getAssignedResults = (status) =>
  request(`/lab/results/assigned${status ? `?status=${status}` : ''}`);

// Sets reviewedAt. Safe to repeat, the first time is kept.
export const markReviewed = (resultId) => request(`/lab/results/${resultId}/reviewed`, { method: 'PATCH' });

// Orders this doctor placed, newest first. status is PENDING or FULFILLED, or leave it out for both.
// patientName is masked once access has ended.
export const getMyOrders = (status) => request(`/lab/orders/mine${status ? `?status=${status}` : ''}`);

// A patient's full record, from every facility: { patientId, diagnoses, prescriptions, allergies, visitNotes }.
// Answers 403 when the doctor has no active access. The view is written to the audit log.
export const getPatientRecord = (patientId) => request(`/clinical/patients/${patientId}/record`);

// The patient's completed lab results. Same 403 rule.
export const getPatientResults = (patientId) => request(`/lab/patients/${patientId}/results`);

// Entries can only be added, never changed or deleted. Each answers 201 with the new entry.
// testResultId must be a completed result of this patient, diagnosisId one of this patient's diagnoses.
export const addDiagnosis = (patientId, { condition, notes, testResultId }) =>
  request(`/clinical/patients/${patientId}/diagnoses`, { method: 'POST', body: { condition, notes, testResultId } });

export const addPrescription = (patientId, { medication, dosage, duration, diagnosisId }) =>
  request(`/clinical/patients/${patientId}/prescriptions`, { method: 'POST', body: { medication, dosage, duration, diagnosisId } });

export const addAllergy = (patientId, { allergen, severity }) =>
  request(`/clinical/patients/${patientId}/allergies`, { method: 'POST', body: { allergen, severity } });

// Every vital is optional, only notes is required.
export const addVisitNote = (patientId, body) =>
  request(`/clinical/patients/${patientId}/visit-notes`, { method: 'POST', body });

// testType is one of the TEST_TYPE_LABELS keys. otherTestName is required when it is OTHER.
export const createOrder = ({ patientId, testType, otherTestName, notes }) =>
  request('/lab/orders', { method: 'POST', body: { patientId, testType, otherTestName, notes } });
