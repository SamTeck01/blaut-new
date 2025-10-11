import { useWriteContract, useReadContract } from 'wagmi';
import { abi, CONTRACT_ADDRESS } from '../../constant';

export const useEmergencyAccess = () => {
  const { writeContract, isPending, error } = useWriteContract();

  // Write functions
  const addEmergencyResponder = async (responderAddress: string) => {
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'addEmergencyResponder',
      args: [responderAddress as `0x${string}`],
    });
  };

  const removeEmergencyResponder = async (responderAddress: string) => {
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'removeEmergencyResponder',
      args: [responderAddress as `0x${string}`],
    });
  };

  const markFileAsEmergency = async (fileId: number) => {
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'markFileAsEmergency',
      args: [BigInt(fileId)],
    });
  };

  const unmarkFileAsEmergency = async (fileId: number) => {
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
    error,
  };
};

export const useGetMyEmergencyResponders = (userAddress?: string) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'getEmergencyRespondersFor',
    args: userAddress ? [userAddress as `0x${string}`] : undefined,
    query: { 
      enabled: !!userAddress,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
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
