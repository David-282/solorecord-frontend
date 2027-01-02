import { Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import RequireProfile from './components/RequireProfile';
import Activate from './pages/Activate';
import Apply from './pages/Apply';
import Home from './pages/Home';
import CompleteProfile from './pages/CompleteProfile';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import PendingFacilities from './pages/admin/PendingFacilities';
import AddStaff from './pages/facility/AddStaff';
import StaffList from './pages/facility/StaffList';
import UnroutedResults from './pages/facility/UnroutedResults';
import AuditLog from './pages/audit/AuditLog';
import AccessGrants from './pages/patient/AccessGrants';
import MyRecord from './pages/patient/MyRecord';
import MyResults from './pages/patient/MyResults';
import OutbreakAlerts from './pages/outbreak/OutbreakAlerts';
import OutbreakRules from './pages/outbreak/OutbreakRules';
import FindPatient from './pages/doctor/FindPatient';
import LabOrders from './pages/lab/LabOrders';
import LabResults from './pages/lab/LabResults';
import WalkIn from './pages/lab/WalkIn';
import MyOrders from './pages/doctor/MyOrders';
import PatientRecord from './pages/doctor/PatientRecord';
import MyPatients from './pages/doctor/MyPatients';
import ResultsToReview from './pages/doctor/ResultsToReview';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/apply" element={<Apply />} />
      <Route path="/activate" element={<Activate />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify" element={<VerifyEmail />} />

      <Route element={<ProtectedRoute roles={['PATIENT']} />}>
        <Route path="/complete-profile" element={<CompleteProfile />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<RequireProfile />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route element={<ProtectedRoute roles={['SUPER_ADMIN']} />}>
              <Route path="/admin/facilities" element={<PendingFacilities />} />
              <Route path="/admin/rules" element={<OutbreakRules />} />
            </Route>
            <Route element={<ProtectedRoute roles={['FACILITY_ADMIN', 'SUPER_ADMIN']} />}>
              <Route path="/outbreak" element={<OutbreakAlerts />} />
            </Route>
            <Route element={<ProtectedRoute roles={['FACILITY_ADMIN', 'SUPER_ADMIN', 'PATIENT']} />}>
              <Route path="/audit" element={<AuditLog />} />
            </Route>
            <Route element={<ProtectedRoute roles={['PATIENT']} />}>
              <Route path="/record" element={<MyRecord />} />
              <Route path="/results" element={<MyResults />} />
              <Route path="/access" element={<AccessGrants />} />
            </Route>
            <Route element={<ProtectedRoute roles={['DOCTOR']} />}>
              <Route path="/patients" element={<MyPatients />} />
              <Route path="/patients/find" element={<FindPatient />} />
              <Route path="/patients/:patientId" element={<PatientRecord />} />
              <Route path="/results/review" element={<ResultsToReview />} />
              <Route path="/orders" element={<MyOrders />} />
            </Route>
            <Route element={<ProtectedRoute roles={['LAB_TECHNICIAN']} />}>
              <Route path="/lab/orders" element={<LabOrders />} />
              <Route path="/lab/results" element={<LabResults />} />
              <Route path="/lab/walk-in" element={<WalkIn />} />
            </Route>
            <Route element={<ProtectedRoute roles={['FACILITY_ADMIN']} />}>
              <Route path="/staff" element={<StaffList />} />
              <Route path="/staff/new" element={<AddStaff />} />
              <Route path="/lab/unrouted" element={<UnroutedResults />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
