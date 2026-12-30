import { useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi';
import { abi, CONTRACT_ADDRESS } from '../../constant';

export const useContractV2 = () => {
  const { writeContract, isPending, error, data: txHash } = useWriteContract();
  const {  } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Write functions
  const deleteFile = async (fileId: number) => {
    console.log('🔥 Attempting to delete file on blockchain:', fileId);
    try {
      const result = await writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'deleteFile',
        args: [BigInt(fileId)],
      });
      console.log('🔥 Delete transaction result:', result);
      return result;
    } catch (error) {
      console.error('🔥 Delete transaction failed:', error);
      throw error;
    }
  };

  const updateFileHash = async (fileId: number, newHash: string) => {
    console.log('✏️ Attempting to update file hash on blockchain:', fileId, newHash);
    try {
      const result = await writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'updateFileHash',
        args: [BigInt(fileId), newHash],
      });
      console.log('✏️ Update transaction result:', result);
      return result;
    } catch (error) {
      console.error('✏️ Update transaction failed:', error);
      throw error;
    }
  };

  const grantAccess = async (fileId: number, userAddress: string, encryptedKey: string) => {
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'grantAccess',
      args: [BigInt(fileId), userAddress as `0x${string}`, encryptedKey],
    });
  };

  const revokeAccess = async (fileId: number, userAddress: string) => {
    return writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'revokeAccess',
      args: [BigInt(fileId), userAddress as `0x${string}`],
    });
  };

  return {
    deleteFile,
    updateFileHash,
    grantAccess,
    revokeAccess,
    isPending,
    error,
  };
};

// Read hooks for V2 functions
export const useFileStatus = (fileId: number | undefined) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'getFileStatus',
    args: fileId !== undefined ? [BigInt(fileId)] : undefined,
  });
};

export const useHasAccess = (fileId: number | undefined, userAddress: string | undefined) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'hasAccess',
    args: fileId !== undefined && userAddress ? [BigInt(fileId), userAddress as `0x${string}`] : undefined,
  });
};

