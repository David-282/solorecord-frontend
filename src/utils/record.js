// True when a record has no allergies, diagnoses, prescriptions or visit notes.
export const isRecordEmpty = (record) =>
  !record.allergies?.length && !record.diagnoses?.length && !record.prescriptions?.length && !record.visitNotes?.length;
