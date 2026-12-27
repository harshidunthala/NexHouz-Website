import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminAuthProvider, RequireAdmin } from './AdminAuth'
import AdminLayout from './AdminLayout'
import AdminLogin from './AdminLogin'
import Dashboard from './Dashboard'
import Advisors from './Advisors'
import Bookings from './Bookings'

/** Everything under /admin. The auth provider lives here, so public pages never contact Supabase auth. */
export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="advisors" element={<Advisors />} />
            <Route path="bookings" element={<Bookings />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </AdminAuthProvider>
  )
}
