// All user-facing text lives here so the copy can be reviewed in one place.
// Tone: plain, brief, active voice. Say what happened, then what to do next.
// Messages that need a value are small functions.

export const common = {
  loading: 'Loading…',
  tryAgain: 'Try again',
  signIn: 'Sign in',
  signOut: 'Sign out',
  skipToContent: 'Skip to main content',
  backToSignIn: 'Back to sign in',
  fallbackError:
    "We couldn't complete that. Try again, and contact your facility administrator if it keeps happening.",
  networkError: "Can't reach SoloRecord. Check your connection and try again.",
  sessionExpired: 'Your session has expired. Sign in again.',
  retry: 'Try again',
  forbiddenTitle: "You don't have access to this page",
  forbiddenBody: 'Your role cannot open this page. Use the menu to go to a page you can use.',
  menu: 'Main menu',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  home: 'Home',
};

export const auth = {
  headline: 'One record for every patient, at your facility.',
};

export const login = {
  lead: 'Sign in to view and update patient records, visits and results.',
  title: 'Sign in',
  sub: 'Use your email and password.',
  emailLabel: 'Email',
  emailPlaceholder: 'name@facility.org',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  submit: 'Sign in',
  submitting: 'Signing in…',
  hint: 'Need access? Ask your facility administrator.',
  notRegistered: 'Facility not registered yet?',
  applyLink: 'Apply here',
  approved: 'Already approved?',
  activateLink: 'Activate your account',
  wrongCredentials: 'Your email or password is incorrect.',
  inactiveAccount: "Your account isn't active yet. Activate it with the code we emailed you.",
};

export const apply = {
  lead: 'Register your facility to start using SoloRecord.',
  title: 'Apply for your facility',
  sub: 'Tell us about your facility and yourself as its administrator. All fields are required.',
  facilityName: 'Facility name',
  licenceNumber: 'Licence number',
  state: 'State',
  selectState: 'Select state',
  lga: 'LGA',
  selectLga: 'Select LGA',
  selectStateFirst: 'Select a state first',
  streetAddress: 'Street address',
  administrator: 'Your details',
  adminFullName: 'Full name',
  adminEmail: 'Email',
  adminPhone: 'Phone',
  submit: 'Submit application',
  submitting: 'Submitting…',
  adminPhonePlaceholder: '08012345678',
  fieldErrors: {
    facilityName: 'Enter the facility name.',
    licenseNumber: 'Enter the licence number.',
    stateId: 'Select a state.',
    lgaId: 'Select an LGA.',
    addressLine: 'Enter the street address.',
    adminFullName: 'Enter your full name.',
    adminEmail: 'Enter a valid email address.',
    adminPhone: 'Enter your phone number.',
  },
  statesLoadError: "Couldn't load the list of states. Reload the page and try again.",
  lgasLoadError: "Couldn't load the LGAs for that state. Select the state again to retry.",
  alreadyApproved: 'Already approved?',
  activateLink: 'Activate your account',
  submittedTitle: 'Application submitted',
  submittedNext: (name, email) =>
    `We'll check the licence for ${name} and email our decision to ${email} as soon as possible. If approved, the email will include a link to activate your account.`,
};

export const activate = {
  headline: 'Welcome to SoloRecord.',
  lead: 'Confirm your email with a one-time code, then choose your password.',
  title: 'Activate your account',
  emailStepSub: 'Enter the email address your account was created for.',
  codeSent: "If an account is waiting for activation, we've sent a code to that email.",
  codeResent: "We've sent a new code. Use the latest one.",
  emailLabel: 'Email',
  codeLabel: 'Code',
  newPassword: 'New password',
  confirmPassword: 'Confirm password',
  sendCode: 'Send code',
  sending: 'Sending…',
  activateAccount: 'Activate account',
  activating: 'Activating…',
  sendNewCode: 'Send a new code',
  differentEmail: 'Use a different email',
  passwordTooShort: 'Your password must be at least 8 characters.',
  passwordMismatch: 'The two passwords do not match.',
  done: 'Your account is active. Sign in with your email and new password.',
  goToSignIn: 'Go to sign in',
  backTo: 'Back to',
  signInLink: 'sign in',
};

export const admin = {
  title: 'Facility applications',
  sub: 'Check each licence before you approve. We email the decision to the facility administrator.',
  loadingList: 'Loading applications…',
  empty: 'No applications are waiting for review.',
  submitted: 'Submitted',
  licenceNumber: 'Licence number',
  adminEmail: 'Administrator email',
  adminName: 'Administrator',
  adminPhone: 'Administrator phone',
  address: 'Address',
  approve: 'Approve',
  reject: 'Reject',
  cancel: 'Cancel',
  working: 'Working…',
  confirmApproval: 'Confirm approval',
  confirmRejection: 'Confirm rejection',
  approveConfirm: (name) => `Approve ${name}? Their administrator will be able to activate an account.`,
  reasonLabel: 'Reason for rejection',
  reasonRequired: 'Give a reason so the applicant knows what to fix.',
  approved: (name) => `Approved ${name}.`,
  rejected: (name) => `Rejected ${name}.`,
};

export const notFound = {
  title: 'Page not found',
  sub: "That page doesn't exist or has moved.",
  goHome: 'Go to the home page',
};

export const home = {
  title: 'Welcome',
  comingSoon: (role) => `${role} tools are coming soon.`,
};
