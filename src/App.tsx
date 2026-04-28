import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Shell } from './components/layout/Shell';
import { Loader2 } from 'lucide-react';
import { AuthScreen } from './components/auth/AuthScreen';
import { ProfileSetup } from './components/auth/ProfileSetup';

// Lazy load components
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { FieldWorkerApp } from './components/field/FieldWorkerApp';
import { VolunteerApp } from './components/volunteer/VolunteerApp';
import { OrganizerDashboard } from './components/organizer/OrganizerDashboard';

function AppContent() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="mt-4 text-sm font-medium text-gray-500 uppercase tracking-widest">Initialising UnityGrid...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (profile?.isNew) {
    return <ProfileSetup />;
  }

  return (
    <Router>
      <Shell>
        <Routes>
          {profile?.role === 'admin' && (
            <>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/reports" element={<FieldWorkerApp />} />
              <Route path="/volunteer" element={<VolunteerApp />} />
            </>
          )}
          {profile?.role === 'field_worker' && (
            <Route path="/" element={<FieldWorkerApp />} />
          )}
          {profile?.role === 'volunteer' && (
            <Route path="/" element={<VolunteerApp />} />
          )}
          {profile?.role === 'organizer' && (
            <Route path="/" element={<OrganizerDashboard />} />
          )}
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
