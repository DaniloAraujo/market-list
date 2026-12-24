import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthProvider from "@/auth/AuthProvider";
import ScrollToTop from "@/components/ScrollToTop";
import { Toaster } from "@/components/ui/sonner";
import AuthCallbackPage from "@/pages/AuthCallbackPage";
import HomePage from "@/pages/HomePage";
import InvitePage from "@/pages/InvitePage";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import { ForgotPasswordPage, ResetPasswordPage } from "@/pages/PasswordPages";
import { PrivacyPage, TermsPage } from "@/pages/LegalPages";
import ChartsScreen from "@/screens/ChartsScreen";
import HistoryScreen from "@/screens/HistoryScreen";
import ListScreen from "@/screens/ListScreen";
import PlansScreen from "@/screens/PlansScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import VerifyEmailPage from "@/pages/VerifyEmailPage";
import { API_ENABLED } from "@/lib/api";

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <Routes>
          <Route index element={<LandingPage />} />
          <Route path="/app" element={<HomePage />}>
            <Route index element={<ListScreen />} />
            <Route path="graficos" element={<ChartsScreen />} />
            <Route path="historico" element={<HistoryScreen />} />
            <Route path="perfil" element={<ProfileScreen />} />
            {API_ENABLED && <Route path="planos" element={<PlansScreen />} />}
          </Route>
          <Route path="/graficos" element={<Navigate to="/app/graficos" replace />} />
          <Route path="/perfil" element={<Navigate to="/app/perfil" replace />} />
          <Route path="/privacidade" element={<PrivacyPage />} />
          <Route path="/termos" element={<TermsPage />} />
          {API_ENABLED && (
            <>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/invite/:token" element={<InvitePage />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
      <Toaster />
    </BrowserRouter>
  );
}
