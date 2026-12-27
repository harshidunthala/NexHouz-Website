import { Routes, Route, Navigate } from 'react-router-dom'
import * as P from './pages'
import PageBackground from './PageBackground'
import AdminApp from './admin'

export default function App() {
  return (
    <>
      <PageBackground />
      <Routes>
        {/* Public website */}
        <Route path="/" element={<P.UserLanding />} />
        <Route path="/links" element={<P.LinksPage />} />
        <Route path="/advisors" element={<P.AdvisorsPage />} />
        <Route path="/advisors/:id" element={<P.AdvisorProfile />} />
        <Route path="/contact" element={<P.ContactPage />} />

        {/* Admin portal (login + protected dashboard) */}
        <Route path="/admin/*" element={<AdminApp />} />

        {/* The old employee self-service portal was retired: send any old link to the admin sign-in page */}
        <Route path="/employee/*" element={<Navigate to="/admin/login" replace />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}
