// The side menu for each role. Add a page here when its route exists, and it shows up
// for that role only. Routes are guarded separately in App.jsx.

export const NAV_BY_ROLE = {
  SUPER_ADMIN: [
    { to: '/admin/facilities', label: 'Facility applications' },
    { to: '/outbreak', label: 'Outbreak alerts' },
    { to: '/admin/rules', label: 'Outbreak rules' },
    { to: '/audit', label: 'Activity log' },
  ],
  FACILITY_ADMIN: [
    { to: '/staff', label: 'Staff' },
    { to: '/lab/unrouted', label: 'Lab results' },
    { to: '/outbreak', label: 'Outbreak alerts' },
    { to: '/audit', label: 'Activity log' },
  ],
  DOCTOR: [
    { to: '/patients', label: 'My patients', end: true },
    { to: '/patients/find', label: 'Find a patient' },
    { to: '/results/review', label: 'Results to review' },
    { to: '/orders', label: 'My orders' },
  ],
  LAB_TECHNICIAN: [
    { to: '/lab/orders', label: 'Orders' },
    { to: '/lab/walk-in', label: 'Walk-in test' },
    { to: '/lab/results', label: 'My results' },
  ],
  PATIENT: [
    { to: '/record', label: 'My record' },
    { to: '/results', label: 'Lab results' },
    { to: '/access', label: 'Access' },
    { to: '/audit', label: 'Activity' },
  ],
};
