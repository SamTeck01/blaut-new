import { useAccount } from 'wagmi';
import { useMemo } from 'react';

export const useAuth = () => {
  const { address, isConnected, isConnecting, isReconnecting, isDisconnected } = useAccount();

  const authState = useMemo(() => {
    // More comprehensive loading state
    const isLoading = isConnecting || isReconnecting;
    
    // Only consider authenticated if we're connected, have an address, and not in a loading state
    const isAuthenticated = isConnected && !!address && !isLoading;

    return {
      isAuthenticated,
      isLoading,
      isDisconnected,
      user: address ? { address, walletAddress: address } : null,
      address
    };
  }, [address, isConnected, isConnecting, isReconnecting, isDisconnected]);

  return authState;
};
