import { TEST_TYPE_LABELS } from '../constants';

// The name of a test for display. "Other" tests carry a free-text name that the backend keeps in lowercase,
// so it is shown with a capital first letter.
export function testName(item) {
  if (item.testType === 'OTHER' && item.otherTestName) {
    return item.otherTestName.charAt(0).toUpperCase() + item.otherTestName.slice(1);
  }
  return TEST_TYPE_LABELS[item.testType] ?? item.testType;
}
