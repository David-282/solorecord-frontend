import { request } from './api';

// The patient's own record: { patientId, diagnoses, prescriptions, allergies, visitNotes }.
// Every entry carries doctorName and facilityName.
export const getMyRecord = () => request('/clinical/me/record');

// The patient's completed lab results:
// [{ id, testType, otherTestName, resultValue, positive, status, completedAt, facilityName, reviewingDoctorName, ... }]
export const getMyResults = () => request('/lab/me/results');
