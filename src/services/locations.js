import { request } from './api';

// [{ stateId, code, name }]
export const getStates = () => request('/location/states', { auth: false });

// [{ lgaId, name, code }]
export const getLgas = (stateId) => request(`/location/states/${stateId}/lgas`, { auth: false });
