import { Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import Activate from './pages/Activate';
import Apply from './pages/Apply';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import PendingFacilities from './pages/admin/PendingFacilities';
import AddStaff from './pages/facility/AddStaff';
import StaffList from './pages/facility/StaffList';
import UnroutedResults from './pages/facility/UnroutedResults';
import AuditLog from './pages/audit/AuditLog';
import OutbreakAlerts from './pages/outbreak/OutbreakAlerts';
import OutbreakRules from './pages/outbreak/OutbreakRules';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/apply" element={<Apply />} />
      <Route path="/activate" element={<Activate />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Home />} />
          <Route element={<ProtectedRoute roles={['SUPER_ADMIN']} />}>
            <Route path="/admin/facilities" element={<PendingFacilities />} />
            <Route path="/admin/rules" element={<OutbreakRules />} />
          </Route>
          <Route element={<ProtectedRoute roles={['FACILITY_ADMIN', 'SUPER_ADMIN']} />}>
            <Route path="/outbreak" element={<OutbreakAlerts />} />
            <Route path="/audit" element={<AuditLog />} />
          </Route>
          <Route element={<ProtectedRoute roles={['FACILITY_ADMIN']} />}>
            <Route path="/staff" element={<StaffList />} />
            <Route path="/staff/new" element={<AddStaff />} />
            <Route path="/lab/unrouted" element={<UnroutedResults />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
