import { Buffer } from 'buffer';
import { RainbowKitProvider, darkTheme, lightTheme } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Routes } from 'react-router-dom';
import { WagmiProvider } from 'wagmi';

import { Layout } from './components/Layout';
import { NewEmergencyAccess } from './components/NewEmergencyAccess';
import { ProtectedRoute } from './components/ProtectedRoute';
import { SharedWithMe } from './components/SharedWithMe';
import { useTheme } from './components/ThemeProvider';
import { VaultUI } from './components/VaultUI';
import { ConnectPage } from './pages/ConnectPage';
import { DashboardPage } from './pages/DashboardPage';
import { EmergencyAccessLearnPage } from './pages/EmergencyAccessLearnPage';
import { config } from './wagmi';

globalThis.Buffer = Buffer;

const queryClient = new QueryClient();

/** Everything that needs a wallet. Loaded on demand so the public pages stay light. */
export default function WalletApp() {
  const { theme } = useTheme();

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={theme === 'dark' ? darkTheme() : lightTheme()}>
          <Routes>
            <Route path="connect" element={<ConnectPage />} />
            <Route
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
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
