SoloRecord Frontend

The web client for SoloRecord, a medical records and outbreak detection platform. Health facilities register, their staff keep patient records and lab results, patients control who can see their data, and the system raises alerts when positive lab results cluster in an area.

This repository holds the React frontend. It talks to the Spring Boot backend at solorecord-backend.

Status

Work in progress. These screens are built:

Screen	Route	Who can use it
Sign in	/login	Everyone
Facility application	/apply	Public
Account activation (emailed code, set password)	/activate	Invited staff and approved facility admins
Facility applications review (approve or reject)	/admin/facilities	Super admin

Planned next: facility admin dashboard (staff management, outbreak alerts), lab technician, doctor and patient screens, and the outbreak rules and review pages for the super admin.

How it fits together
Roles. The backend has five roles: PATIENT, DOCTOR, LAB_TECHNICIAN, FACILITY_ADMIN and SUPER_ADMIN. After sign-in the API returns { token, role, userId, email }. The role decides which routes a user can enter.
Authentication. The app keeps the session in the browser's localStorage and sends the token as a bearer token on every request. If the server answers 401, the session is cleared and the user is sent back to sign in.
Route protection. ProtectedRoute blocks signed-out users and can be limited to specific roles. This is a convenience only. The backend enforces permissions on every endpoint, so the frontend never decides what a user is allowed to do.
Onboarding flow. Facilities apply, the super admin approves, and the facility admin activates the account with an emailed one-time code. Staff added by a facility admin activate the same way.
Tech stack
React 19
React Router 7
Vite 8
ESLint
Plain CSS with design tokens (src/styles/tokens.css)
Getting started

You need Node.js and a running instance of the backend.

bash
npm install
npm run dev

The app runs at http://localhost:5173. In development, Vite proxies every request that starts with /api to http://localhost:8080 (see vite.config.js), so start the backend on port 8080 first. If the backend is not running, pages that load data, such as the facility application form, will show an error.

Other scripts:

bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
Project structure
src/
  components/   Shared UI: AppShell (top bar), AuthLayout (split sign-in layout),
                Field, SelectField, ProtectedRoute
  context/      AuthProvider and its context: session state, login, logout
  hooks/        useAuth
  pages/        One file per screen (admin screens live in pages/admin)
  services/     API calls, one file per backend area (auth, facilities,
                locations, admin). api.js holds the shared request helper
  styles/       tokens.css (colours, radii, font) and app.css
  constants.js  Role labels
  App.jsx       Route table
  main.jsx      Entry point

Components never call fetch directly. All requests go through services/api.js, which adds the token, parses plain-text and JSON error bodies, and turns failures into an ApiError with a readable message.

Design

An indigo, clinical look built on CSS variables in src/styles/tokens.css: a deep indigo brand colour, near-navy text, soft lavender form fields, and red reserved for errors and destructive actions. Public screens use a split layout (brand panel on the left, form on the right) that stacks on small screens.

Conventions
Keep API calls in src/services, and keep one function per endpoint with a comment showing the response shape.
Reuse Field and SelectField for form inputs so labels stay linked to inputs.
Use the design tokens instead of hard-coded colours.
Known limitations
The session token is stored in localStorage and its expiry is only detected when the server rejects it.
Form validation is minimal and mostly relies on the backend's responses.
No automated tests yet.
The API base path is fixed to /api/v1 and relies on the Vite proxy during development. A deployed build needs a reverse proxy or a configurable API URL, and the backend must allow the frontend's origin in its CORS settings.
Related
Backend: https://github.com/David-282/solorecord-backend
