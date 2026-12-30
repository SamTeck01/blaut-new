import { connectorsForWallets, getDefaultConfig } from '@rainbow-me/rainbowkit';
import { injectedWallet } from '@rainbow-me/rainbowkit/wallets';
import { createConfig, http } from 'wagmi';
import { sepolia } from 'wagmi/chains';

const appName = 'Blault';
const projectId = import.meta.env.VITE_WALLET_CONNECT_ID;

// getDefaultConfig throws without a WalletConnect ID. Fall back to browser-extension wallets only.
const createBrowserWalletConfig = () =>
  createConfig({
    chains: [sepolia],
    connectors: connectorsForWallets(
      [{ groupName: 'Browser wallets', wallets: [injectedWallet] }],
      { appName, projectId: 'not-configured' }
    ),
    transports: { [sepolia.id]: http() },
    ssr: true,
  });

export const config = projectId
  ? getDefaultConfig({ appName, projectId, chains: [sepolia], ssr: true })
  : createBrowserWalletConfig();

declare module 'wagmi' {
  interface Register {
    config: typeof config;
  }
}
