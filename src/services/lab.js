import { request } from './api';

// Lab technician only. Everything works on the technician's own facility.

// Orders from doctors that still need a result, oldest first. An order stays here until its result is completed,
// even if a draft result has been saved for it.
export const getPendingOrders = () => request('/lab/orders/pending');

// The technician's own results, newest first. status is PENDING (drafts) or COMPLETED, or leave it out for both.
// Each one has testOrderId, which is null for a walk-in test.
export const getMyResults = (status) => request(`/lab/results/mine${status ? `?status=${status}` : ''}`);

// Saves a draft for an order. Answers 409 if the order already has a result.
export const enterOrderResult = (orderId, { resultValue, positive }) =>
  request(`/lab/orders/${orderId}/results`, { method: 'POST', body: { resultValue, positive } });

// Changes a draft. A completed result cannot be changed (409).
export const updateResult = (resultId, { resultValue, positive }) =>
  request(`/lab/results/${resultId}`, { method: 'PATCH', body: { resultValue, positive } });

// Makes a draft final. It is then visible to the doctor, and the order is marked done.
export const completeResult = (resultId) => request(`/lab/results/${resultId}/complete`, { method: 'PATCH' });

// Saves a draft for a walk-in test, one that no doctor ordered. The patient must have finished their profile (404 if not).
// testType is a TEST_TYPE_LABELS key, otherTestName is required when it is OTHER (up to 100 characters).
export const enterWalkInResult = ({ patientId, testType, otherTestName, resultValue, positive }) =>
  request('/lab/results', { method: 'POST', body: { patientId, testType, otherTestName, resultValue, positive } });
