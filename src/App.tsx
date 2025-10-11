import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ConnectPage } from './pages/ConnectPage';
import { DashboardPage } from './pages/DashboardPage';
import { VaultUI } from './components/VaultUI';
import { SharedWithMe } from './components/SharedWithMe';
import { NewEmergencyAccess } from './components/NewEmergencyAccess';
import { EmergencyAccessLearnPage } from './pages/EmergencyAccessLearnPage';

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
          <Route path="emergency" element={<NewEmergencyAccess />} />
          <Route path="emergency/learn" element={<EmergencyAccessLearnPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;