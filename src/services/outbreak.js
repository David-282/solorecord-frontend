import { request } from './api';

// Facility admin: alerts for their LGA and state. Super admin: every alert.
// status is optional: OPEN, ESCALATED, DISMISSED or REOPENED.
// Returns [{ id, condition, caseCount, geography, geographyScope, windowStart, windowEnd, status,
//   detectedAt, escalatedBy, escalatedAt, dismissalReason, reviewedBySuperAdmin, reviewDecision }]
export const getAlerts = (status) => request(`/outbreak/alerts${status ? `?status=${status}` : ''}`);

// Facility admin. Both answer with the updated alert.
export const escalateAlert = (id) => request(`/outbreak/alerts/${id}/escalate`, { method: 'PATCH' });
export const dismissAlert = (id, reason) =>
  request(`/outbreak/alerts/${id}/dismiss`, { method: 'PATCH', body: { reason } });

// Super admin. decision is CONFIRM_DISMISSAL or REOPEN.
export const reviewAlert = (id, decision) =>
  request(`/outbreak/alerts/${id}/review`, { method: 'PATCH', body: { decision } });

// Super admin. Returns [{ condition, minCaseCount, timeWindowDays, geographyScope }]
export const getRules = () => request('/outbreak/rules');
export const saveRule = (condition, { minCaseCount, timeWindowDays, geographyScope }) =>
  request(`/outbreak/rules/${condition}`, { method: 'PUT', body: { minCaseCount, timeWindowDays, geographyScope } });
