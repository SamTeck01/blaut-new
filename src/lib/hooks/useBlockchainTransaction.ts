import { useState } from 'react';
import { useWriteContract } from 'wagmi';
import { abi, CONTRACT_ADDRESS } from '../../constant';

export interface TransactionState {
  isLoading: boolean;
  isPending: boolean;
  isSuccess: boolean;
  error: string | null;
}

export const useBlockchainTransaction = () => {
  const [state, setState] = useState<TransactionState>({
    isLoading: false,
    isPending: false,
    isSuccess: false,
    error: null,
  });

  const { writeContract } = useWriteContract();

  const deleteFileOnBlockchain = async (fileId: number, onSuccess?: () => Promise<void>): Promise<boolean> => {
    try {
      setState(prev => ({
        ...prev,
        isLoading: true,
        isPending: true,
        error: null,
      }));

      console.log(`🔥 Executing deleteFile transaction for fileId: ${fileId}`);

      await writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'deleteFile',
        args: [BigInt(fileId)],
      });

      console.log(`✅ Delete transaction submitted successfully`);

      setState(prev => ({
        ...prev,
        isPending: false,
        isSuccess: true,
        isLoading: false,
      }));

      // Execute callback after transaction submission
      if (onSuccess) {
        try {
          console.log(`🗄️ Executing post-transaction callback...`);
          await onSuccess();
          console.log(`🎉 Post-transaction callback completed successfully`);
        } catch (callbackError) {
          console.error(`❌ Post-transaction callback failed:`, callbackError);
          throw new Error(`Database update failed after blockchain success: ${callbackError}`);
        }
      }

      return true;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Delete transaction failed';
      console.error(`❌ Delete transaction failed:`, error);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        isPending: false,
        isSuccess: false,
        error: errorMessage,
      }));

      return false;
    }
  };

  // Update file hash on blockchain
  const updateFileHashOnBlockchain = async (fileId: number, newHash: string, onSuccess?: () => Promise<void>): Promise<boolean> => {
    try {
      setState(prev => ({
        ...prev,
        isLoading: true,
        isPending: true,
        error: null,
      }));

      console.log(`✏️ Executing updateFileHash transaction for fileId: ${fileId}, newHash: ${newHash}`);

      await writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'updateFileHash',
        args: [BigInt(fileId), newHash],
      });

      console.log(`✅ Update hash transaction submitted successfully`);

      setState(prev => ({
        ...prev,
        isPending: false,
        isSuccess: true,
        isLoading: false,
      }));

      // Execute callback after transaction submission
      if (onSuccess) {
        try {
          console.log(`🗄️ Executing post-transaction callback...`);
          await onSuccess();
          console.log(`🎉 Post-transaction callback completed successfully`);
        } catch (callbackError) {
          console.error(`❌ Post-transaction callback failed:`, callbackError);
          throw new Error(`Database update failed after blockchain success: ${callbackError}`);
        }
      }

      return true;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Update transaction failed';
      console.error(`❌ Update transaction failed:`, error);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        isPending: false,
        isSuccess: false,
        error: errorMessage,
      }));

      return false;
    }
  };

  // Grant access on blockchain
  const grantAccessOnBlockchain = async (
    fileId: number, 
    userAddress: string, 
    encryptedKey: string,
    onSuccess?: () => Promise<void>
  ): Promise<boolean> => {
    try {
      setState(prev => ({
        ...prev,
        isLoading: true,
        isPending: true,
        error: null,
      }));

      console.log(`🔑 Executing grantAccess transaction for fileId: ${fileId}, user: ${userAddress}`);

      await writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'grantAccess',
        args: [BigInt(fileId), userAddress as `0x${string}`, encryptedKey],
      });

      console.log(`✅ Grant access transaction submitted successfully`);

      setState(prev => ({
        ...prev,
        isPending: false,
        isSuccess: true,
        isLoading: false,
      }));

      if (onSuccess) {
        try {
          await onSuccess();
          console.log(`🎉 Post-transaction callback completed successfully`);
        } catch (callbackError) {
          console.error(`❌ Post-transaction callback failed:`, callbackError);
          throw new Error(`Database update failed after blockchain success: ${callbackError}`);
        }
      }

      return true;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Grant access transaction failed';
      console.error(`❌ Grant access transaction failed:`, error);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        isPending: false,
        isSuccess: false,
        error: errorMessage,
      }));

      return false;
    }
  };

  // Revoke access on blockchain
  const revokeAccessOnBlockchain = async (
    fileId: number, 
    userAddress: string,
    onSuccess?: () => Promise<void>
  ): Promise<boolean> => {
    try {
      setState(prev => ({
        ...prev,
        isLoading: true,
        isPending: true,
        error: null,
      }));

      console.log(`🚫 Executing revokeAccess transaction for fileId: ${fileId}, user: ${userAddress}`);

      await writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'revokeAccess',
        args: [BigInt(fileId), userAddress as `0x${string}`],
      });

      console.log(`✅ Revoke access transaction submitted successfully`);

      setState(prev => ({
        ...prev,
        isPending: false,
        isSuccess: true,
        isLoading: false,
      }));

      if (onSuccess) {
        try {
          await onSuccess();
          console.log(`🎉 Post-transaction callback completed successfully`);
        } catch (callbackError) {
          console.error(`❌ Post-transaction callback failed:`, callbackError);
          throw new Error(`Database update failed after blockchain success: ${callbackError}`);
        }
      }

      return true;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Revoke access transaction failed';
      console.error(`❌ Revoke access transaction failed:`, error);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        isPending: false,
        isSuccess: false,
        error: errorMessage,
      }));

      return false;
    }
  };

  const reset = () => {
    setState({
      isLoading: false,
      isPending: false,
      isSuccess: false,
      error: null,
    });
  };

  return {
    state,
    deleteFileOnBlockchain,
    updateFileHashOnBlockchain,
    grantAccessOnBlockchain,
    revokeAccessOnBlockchain,
    reset,
    // Legacy compatibility
    isPending: state.isPending,
    isSuccess: state.isSuccess,
    error: state.error,
  };
};
