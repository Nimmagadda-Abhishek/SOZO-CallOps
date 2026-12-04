import { Route, Routes } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { ContactPage } from './pages/ContactPage'
import { SignupPage } from './pages/SignupPage'
import { OwnerDashboardPage, OwnerLoginPage } from './pages/OwnerPages'
import { TelecallerDashboardPage, TelecallerLoginPage } from './pages/TelecallerPages'
import { RefundPolicyPage, TermsAndConditionsPage } from './pages/LegalPage'
import { SuperAdminPage } from './pages/SuperAdminPage'

export default function App() {
  return (
    <Routes>
      <Route path="/super-admin" element={<SuperAdminPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/owner/login" element={<OwnerLoginPage />} />
      <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
      <Route path="/telecaller/login" element={<TelecallerLoginPage />} />
      <Route path="/telecaller/dashboard" element={<TelecallerDashboardPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
      <Route path="/refund-policy" element={<RefundPolicyPage />} />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  )
}
