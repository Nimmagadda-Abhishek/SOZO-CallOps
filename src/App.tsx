import { Route, Routes } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { ContactPage } from './pages/ContactPage'
import { SignupPage } from './pages/SignupPage'
import { OwnerDashboardPage, OwnerLoginPage } from './pages/OwnerPages'
import { RefundPolicyPage, TermsAndConditionsPage } from './pages/LegalPage'

export default function App() {
  return (
    <Routes>
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/owner/login" element={<OwnerLoginPage />} />
      <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
      <Route path="/refund-policy" element={<RefundPolicyPage />} />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  )
}
