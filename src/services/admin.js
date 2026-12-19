import { request } from './api';

// Super Admin only.
// Returns [{ id, facilityName, licenseNumber, addressLine, lgaId, lgaName, stateName,
//   adminFullName, adminEmail, adminPhone, submittedAt }]
export const getPendingFacilities = () => request('/admin/facilities/pending');

export const approveFacility = (id) =>
  request(`/admin/facilities/${id}/approve`, { method: 'PATCH' });

export const rejectFacility = (id, rejectionMessage) =>
  request(`/admin/facilities/${id}/reject`, { method: 'PATCH', body: { rejectionMessage } });
