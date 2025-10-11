import { useWriteContract, useReadContract, useWatchContractEvent } from 'wagmi';
import { abi, CONTRACT_ADDRESS } from '../../constant';
import { useEffect } from 'react';

export const useEmergencyAccess = () => {
  const { writeContract, isPending, error, isSuccess, data: hash } = useWriteContract();

  // Write functions
  const addEmergencyResponder = async (responderAddress: string) => {
    console.log('🚀 Adding emergency responder:', responderAddress);
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'addEmergencyResponder',
      args: [responderAddress as `0x${string}`],
    });
  };

  const removeEmergencyResponder = async (responderAddress: string) => {
    console.log('🗑️ Removing emergency responder:', responderAddress);
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'removeEmergencyResponder',
      args: [responderAddress as `0x${string}`],
    });
  };

  const markFileAsEmergency = async (fileId: number) => {
    console.log('🚨 Marking file as emergency:', fileId);
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'markFileAsEmergency',
      args: [BigInt(fileId)],
    });
  };

  const unmarkFileAsEmergency = async (fileId: number) => {
    console.log('✋ Unmarking file as emergency:', fileId);
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'unmarkFileAsEmergency',
      args: [BigInt(fileId)],
    });
  };

  const cleanupFileAccess = async (fileId: number) => {
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'cleanupFileAccess',
      args: [BigInt(fileId)],
    });
  };

  return {
    addEmergencyResponder,
    removeEmergencyResponder,
    markFileAsEmergency,
    unmarkFileAsEmergency,
    cleanupFileAccess,
    isPending,
    isSuccess,
    error,
    hash,
  };
};

// Fixed hook with proper configuration
export const useGetMyEmergencyResponders = (userAddress?: `0x${string}`) => {
  const result = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'getEmergencyRespondersFor',
    args: userAddress ? [userAddress] : undefined,
    query: { 
      enabled: !!userAddress,
      refetchInterval: 5000, // Refetch every 5 seconds
      staleTime: 0, // Always consider data stale
    },
  });

  // Debug logging
  useEffect(() => {
    if (userAddress) {
      console.log('🔍 Emergency Responders Query:');
      console.log('  Contract:', CONTRACT_ADDRESS);
      console.log('  User Address:', userAddress);
      console.log('  Status:', result.status);
      console.log('  Is Loading:', result.isLoading);
      console.log('  Is Error:', result.isError);
      console.log('  Is Success:', result.isSuccess);
      console.log('  Data:', result.data);
      console.log('  Error:', result.error);
      
      if (result.isSuccess && result.data) {
        console.log(`  ✅ Found ${Array.isArray(result.data) ? result.data.length : 0} responder(s)`);
      }
    }
  }, [userAddress, result.status, result.data, result.isError, result.isSuccess]);

  return result;
};

// Alternative: Watch for events and refetch
export const useWatchEmergencyResponders = (userAddress?: `0x${string}`, onResponderChange?: () => void) => {
  // Watch for EmergencyResponderAdded events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi,
    eventName: 'EmergencyResponderAdded',
    onLogs: (logs) => {
      console.log('🔔 EmergencyResponderAdded event:', logs);
      if (logs.some(log => log.args.user?.toLowerCase() === userAddress?.toLowerCase())) {
        console.log('  Event matches current user!');
        onResponderChange?.();
      }
    },
  });

  // Watch for EmergencyResponderRemoved events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi,
    eventName: 'EmergencyResponderRemoved',
    onLogs: (logs) => {
      console.log('🔔 EmergencyResponderRemoved event:', logs);
      if (logs.some(log => log.args.user?.toLowerCase() === userAddress?.toLowerCase())) {
        console.log('  Event matches current user!');
        onResponderChange?.();
      }
    },
  });
};

export const useIsMyEmergencyResponder = (responderAddress?: string, userAddress?: string) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'isMyEmergencyResponder',
    args: responderAddress ? [responderAddress as `0x${string}`] : undefined,
    query: { enabled: !!responderAddress && !!userAddress },
  });
};

export const useGetEmergencyAccessibleFiles = (address?: string) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'getEmergencyAccessibleFiles',
    args: [],
    query: { enabled: !!address },
  });
};

export const useIsEmergencyFile = (fileId?: number) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'isEmergencyFile',
    args: fileId !== undefined ? [BigInt(fileId)] : undefined,
    query: { enabled: fileId !== undefined },
  });
};
