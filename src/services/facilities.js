import { request } from './api';

// data: { facilityName, addressLine, lgaId, licenseNumber, adminFullName, adminEmail, adminPhone }
// Returns { id, facilityName, submittedAt, message, status }
export const applyForFacility = (data) =>
  request('/facilities/apply', { method: 'POST', body: data, auth: false });
