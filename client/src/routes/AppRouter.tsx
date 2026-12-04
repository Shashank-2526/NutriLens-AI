import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { AuthPage } from '../pages/AuthPage'
import { ChatPage } from '../pages/ChatPage'
import { DashboardPage } from '../pages/DashboardPage'
import { GoogleCallbackPage } from '../pages/GoogleCallbackPage'
import { LandingPage } from '../pages/LandingPage'
import { NutriScanPage } from '../pages/NutriScanPage'
import { ProfilePage } from '../pages/ProfilePage'
import { RecommendationsPage } from '../pages/RecommendationsPage'
import { ReportsPage } from '../pages/ReportsPage'
import { TrackingPage } from '../pages/TrackingPage'
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute'

export function AppRouter() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
          </Route>
          <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/nutriscan" element={<NutriScanPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/recommendations" element={<RecommendationsPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/tracking" element={<TrackingPage />} />
            </Route>
          </Route>

          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
