import { request } from './api';

// Facility admin only. Everything works on the admin's own facility.

// Returns [{ id, fullName, email, role, status }]. Includes the admin themselves.
export const getStaff = () => request('/users/facility');

// role is DOCTOR or LAB_TECHNICIAN. Answers 201 with no body.
export const addStaff = ({ fullName, email, phoneNumber, role }) =>
  request('/users/staff', { method: 'POST', body: { fullName, email, phoneNumber, role } });

export const deactivateStaff = (id) => request(`/users/${id}/deactivate`, { method: 'PATCH' });
export const activateStaff = (id) => request(`/users/${id}/activate`, { method: 'PATCH' });

// Completed lab-initiated results that still need a reviewing doctor.
// Returns [{ id, patientName, labTechName, testType, otherTestName, resultValue, positive, completedAt, ... }]
export const getUnroutedResults = () => request('/lab/results/unrouted');

export const routeResult = (resultId, doctorId) =>
  request(`/lab/results/${resultId}/reviewer`, { method: 'PATCH', body: { doctorId } });
