import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ConnectPage } from './pages/ConnectPage';
import { DashboardPage } from './pages/DashboardPage';
import { VaultUI } from './components/VaultUI';
import { SharedWithMe } from './components/SharedWithMe';
import { EmergencyAccess } from './components/EmergencyAccess';
import { EmergencyResponderView } from './components/EmergencyResponderView';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/connect" element={<ConnectPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="vault" element={<VaultUI />} />
          <Route path="shared" element={<SharedWithMe />} />
          <Route path="emergency" element={<EmergencyAccess />} />
          <Route path="emergency-responder" element={<EmergencyResponderView />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;