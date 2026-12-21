// The side menu for each role. Add a page here when its route exists, and it shows up
// for that role only. Routes are guarded separately in App.jsx.
const HOME = { to: '/', label: 'Home', end: true };

export const NAV_BY_ROLE = {
  SUPER_ADMIN: [{ to: '/admin/facilities', label: 'Facility applications' }],
  FACILITY_ADMIN: [
    { to: '/staff', label: 'Staff' },
    { to: '/lab/unrouted', label: 'Lab results' },
  ],
  DOCTOR: [HOME],
  LAB_TECHNICIAN: [HOME],
  PATIENT: [HOME],
};
