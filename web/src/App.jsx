import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import ScannerPage from './pages/ScannerPage';
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import EncyclopediaPage from './pages/EncyclopediaPage';
import CalendarPage from './pages/CalendarPage';
import AssistantPage from './pages/AssistantPage';
import HistoryPage from './pages/HistoryPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import CropAdvisorPage from './pages/CropAdvisorPage';
import LifecyclePage from './pages/LifecyclePage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/scan" element={<ScannerPage />} />
            <Route path="/crop-advisor" element={<CropAdvisorPage />} />
            <Route path="/lifecycle" element={<LifecyclePage />} />
            <Route path="/symptom-checker" element={<SymptomCheckerPage />} />
            <Route path="/encyclopedia" element={<EncyclopediaPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </LanguageProvider>
  );
}
