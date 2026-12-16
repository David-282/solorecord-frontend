import { Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import Activate from './pages/Activate';
import Apply from './pages/Apply';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import PendingFacilities from './pages/admin/PendingFacilities';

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
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
