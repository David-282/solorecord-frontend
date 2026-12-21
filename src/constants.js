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
