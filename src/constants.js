export const ROLE_LABELS = {
  PATIENT: 'Patient',
  DOCTOR: 'Doctor',
  FACILITY_ADMIN: 'Facility admin',
  SUPER_ADMIN: 'Super admin',
  LAB_TECHNICIAN: 'Lab technician',
};

// Roles a facility admin can add. The backend accepts only these two.
export const STAFF_ROLES = [
  { value: 'DOCTOR', label: 'Doctor' },
  { value: 'LAB_TECHNICIAN', label: 'Lab technician' },
];

export const TEST_TYPE_LABELS = {
  MALARIA: 'Malaria',
  TYPHOID: 'Typhoid',
  CHOLERA: 'Cholera',
  LASSA_FEVER: 'Lassa fever',
  COVID_19: 'COVID-19',
  TUBERCULOSIS: 'Tuberculosis',
  HIV: 'HIV',
  HEPATITIS_B: 'Hepatitis B',
  MENINGITIS: 'Meningitis',
  OTHER: 'Other',
};

// Tests the outbreak engine counts. OTHER is never monitored, so it can't have a rule.
export const MONITORED_CONDITIONS = Object.keys(TEST_TYPE_LABELS).filter((k) => k !== 'OTHER');

export const GEOGRAPHY_LABELS = { LGA: 'Local government area', STATE: 'State' };

// Matches the action names the backend writes to the audit log.
export const AUDIT_ACTION_LABELS = {
  ACCESS_REQUESTED: 'Access requested',
  ACCESS_GRANTED: 'Access granted',
  ACCESS_DENIED: 'Access denied',
  ACCESS_REVOKED: 'Access revoked',
  ACCESS_ATTEMPT_DENIED: 'Access attempt blocked',
  DIAGNOSIS_RECORDED: 'Diagnosis recorded',
  PRESCRIPTION_RECORDED: 'Prescription recorded',
  ALLERGY_RECORDED: 'Allergy recorded',
  VISIT_NOTE_RECORDED: 'Visit note recorded',
  RECORD_VIEWED: 'Record viewed',
  PATIENT_LOOKUP: 'Patient looked up',
  TEST_ORDERED: 'Test ordered',
  TEST_RESULT_ENTERED: 'Test result entered',
  TEST_RESULT_COMPLETED: 'Test result completed',
  TEST_RESULT_ROUTED: 'Test result assigned to a doctor',
  TEST_RESULT_REVIEWED: 'Test result reviewed',
  FACILITY_APPROVED: 'Facility approved',
  FACILITY_REJECTED: 'Facility rejected',
  STAFF_ONBOARDED: 'Staff added',
  STAFF_DEACTIVATED: 'Staff deactivated',
  STAFF_REACTIVATED: 'Staff reactivated',
  OUTBREAK_ALERT_RAISED: 'Outbreak alert raised',
  OUTBREAK_ALERT_ESCALATED: 'Outbreak alert escalated',
  OUTBREAK_ALERT_DISMISSED: 'Outbreak alert dismissed',
  OUTBREAK_ALERT_REVIEWED: 'Dismissal reviewed',
};
