import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { WorkspaceProvider } from '../context/WorkspaceContext'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { AuthPage } from '../pages/AuthPage'
import { ChatPage } from '../pages/ChatPage'
import { DashboardPage } from '../pages/DashboardPage'
import { GoogleCallbackPage } from '../pages/GoogleCallbackPage'
import { MealPlannerPage } from '../pages/MealPlannerPage'
import { NutriScanPage } from '../pages/NutriScanPage'
import { NutritionAnalysisPage } from '../pages/NutritionAnalysisPage'
import { ProfilePage } from '../pages/ProfilePage'
import { RecommendationsPage } from '../pages/RecommendationsPage'
import { ReportsPage } from '../pages/ReportsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { ShoppingPage } from '../pages/ShoppingPage'
import { TrackingPage } from '../pages/TrackingPage'
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute'

export function AppRouter() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<AuthPage />} />
              <Route path="/register" element={<AuthPage />} />
            </Route>
            <Route
              path="/auth/google/callback"
              element={<GoogleCallbackPage />}
            />

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/analysis" element={<NutritionAnalysisPage />} />
                <Route path="/nutriscan" element={<NutriScanPage />} />
                <Route path="/scan" element={<NutriScanPage />} />
                <Route path="/recommendations" element={<RecommendationsPage />} />
                <Route path="/foods" element={<RecommendationsPage />} />
                <Route path="/planner" element={<MealPlannerPage />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/assistant" element={<ChatPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/tracking" element={<TrackingPage />} />
                <Route path="/progress" element={<TrackingPage />} />
                <Route path="/shopping" element={<ShoppingPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </WorkspaceProvider>
    </AuthProvider>
  )
}
