import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base, mainnet, sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Encrypted Vault Daap',
  projectId: import.meta.env.VITE_WALLET_CONNECT_ID,
  chains: [base, mainnet, sepolia],
  ssr: true,
});

declare module 'wagmi' {
  interface Register {
    config: typeof config;
  }
}
