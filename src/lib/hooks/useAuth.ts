import { useAccount } from 'wagmi';
import { useMemo } from 'react';

export const useAuth = () => {
  const { address, isConnected, isConnecting } = useAccount();

  const authState = useMemo(() => ({
    isAuthenticated: isConnected && !!address,
    isLoading: isConnecting,
    user: address ? { address, walletAddress: address } : null,
    address
  }), [address, isConnected, isConnecting]);

  return authState;
};
