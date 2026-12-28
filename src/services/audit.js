import { request } from './api';

// Both return { content, page, size, totalElements, totalPages }, newest entry first.
// An entry is { id, actorName, action, entityType, facilityName, timestamp, details, ... }.

// Patient: who has looked at or changed their own record.
export const getMyAudit = (page = 0, size = 20) => request(`/audit/me?page=${page}&size=${size}`);

// Facility admin: activity at their own facility.
export const getFacilityAudit = (page = 0, size = 20) => request(`/audit/facility?page=${page}&size=${size}`);

// Super admin: everything, with optional filters. from and to are ISO date-times.
export function searchAudit({ patientId, actorUserId, action, from, to, page = 0, size = 20 }) {
  const params = new URLSearchParams({ page, size });
  Object.entries({ patientId, actorUserId, action, from, to }).forEach(([k, v]) => v && params.set(k, v));
  return request(`/audit?${params}`);
}
