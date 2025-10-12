import { useState, useCallback } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { abi, CONTRACT_ADDRESS } from '../../constant';
import { 
  getEncryptedKeyForUser, 
  grantFileAccess,
  FileWithAccess 
} from '../../utils/file';
import { decryptKeyForWallet, encryptKeyForWallet } from '../crypto';

export interface SharingState {
  isSharing: boolean;
  progress: string;
  error: string | null;
  success: boolean;
}

export const useFileSharing = () => {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { writeContract, data: hash, isPending } = useWriteContract();
  
  const [sharingState, setSharingState] = useState<SharingState>({
    isSharing: false,
    progress: '',
    error: null,
    success: false
  });

  const { isLoading: isConfirming,  } = useWaitForTransactionReceipt({
    hash,
  });

  const validateAddress = useCallback((newUserAddress: string): { isValid: boolean; message: string } => {
    if (!newUserAddress) {
      return { isValid: false, message: 'Please enter a wallet address' };
    }

    if (!newUserAddress.startsWith('0x') || newUserAddress.length !== 42) {
      return { isValid: false, message: 'Please enter a valid Ethereum address' };
    }

    if (!address) {
      return { isValid: false, message: 'Your wallet is not connected' };
    }

    if (newUserAddress.toLowerCase() === address.toLowerCase()) {
      return { isValid: false, message: 'You cannot share a file with yourself' };
    }

    return { isValid: true, message: 'Valid address' };
  }, [address]);

  const checkExistingAccess = useCallback((file: FileWithAccess, newUserAddress: string): boolean => {
    return file.shared_with?.some(
      access => access.wallet_address.toLowerCase() === newUserAddress.toLowerCase()
    ) || false;
  }, []);

  const shareFile = useCallback(async (
    file: FileWithAccess, 
    newUserAddress: string
  ): Promise<boolean> => {
    if (!address) {
      setSharingState({ isSharing: false, progress: '', error: 'Wallet not connected', success: false });
      return false;
    }

    // Validate address
    const validation = validateAddress(newUserAddress);
    if (!validation.isValid) {
      setSharingState({ isSharing: false, progress: '', error: validation.message, success: false });
      return false;
    }

    // Check if user already has access
    if (checkExistingAccess(file, newUserAddress)) {
      setSharingState({ isSharing: false, progress: '', error: 'User already has access to this file', success: false });
      return false;
    }

    // Check if file has contract_file_id (is on blockchain)
    if (!file.contract_file_id) {
      setSharingState({ 
        isSharing: false, 
        progress: '', 
        error: 'This file needs to be uploaded to blockchain before sharing', 
        success: false 
      });
      return false;
    }

    setSharingState({ isSharing: true, progress: 'Starting file sharing...', error: null, success: false });

    try {
      // Step 1: Get the file key for the current user (owner)
      setSharingState(prev => ({ ...prev, progress: 'Retrieving your file key...' }));
      console.log('📥 Getting encrypted key for owner:', address);
      
      const ownerEncryptedKey = await getEncryptedKeyForUser(file.id, address);
      if (!ownerEncryptedKey) {
        throw new Error('Could not retrieve your file key. You may not have access to this file.');
      }

      // Step 2: Decrypt the file key with owner's wallet
      setSharingState(prev => ({ ...prev, progress: 'Decrypting file key with your wallet...' }));
      console.log('🔓 Decrypting file key for owner');
      
      const fileKey = await decryptKeyForWallet(ownerEncryptedKey, address, signMessageAsync);
      console.log('✅ File key decrypted successfully');

      // Step 3: Encrypt the file key for the new user
      setSharingState(prev => ({ ...prev, progress: 'Encrypting key for new user...' }));
      console.log('🔐 Encrypting file key for new user:', newUserAddress);
      
      const encryptedKeyForNewUser = await encryptKeyForWallet(fileKey, newUserAddress, signMessageAsync);
      console.log('✅ File key encrypted for new user');

      // Step 4: Grant access on blockchain first
      setSharingState(prev => ({ ...prev, progress: 'Granting access on blockchain...' }));
      console.log('⛓️ Calling blockchain grantAccess...');
      console.log('  File ID:', file.contract_file_id);
      console.log('  New User:', newUserAddress);
      console.log('  Encrypted Key length:', encryptedKeyForNewUser.length);

      await writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'grantAccess',
        args: [
          BigInt(file.contract_file_id),
          newUserAddress as `0x${string}`,
          encryptedKeyForNewUser
        ],
      });

      // Wait for transaction confirmation
      setSharingState(prev => ({ ...prev, progress: 'Waiting for blockchain confirmation...' }));
      
      // Give some time for transaction to be mined
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Step 5: Update database after blockchain success
      setSharingState(prev => ({ ...prev, progress: 'Updating database...' }));
      console.log('💾 Granting access in database...');
      
      await grantFileAccess(file.id, newUserAddress, encryptedKeyForNewUser, address);
      console.log('✅ Database updated');

      setSharingState({ 
        isSharing: false, 
        progress: `File shared successfully with ${newUserAddress.slice(0, 6)}...${newUserAddress.slice(-4)} 🎉`, 
        error: null, 
        success: true 
      });

      return true;

    } catch (error) {
      console.error('❌ Sharing failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Sharing failed';
      setSharingState({ isSharing: false, progress: '', error: errorMessage, success: false });
      return false;
    }
  }, [address, validateAddress, checkExistingAccess, writeContract]);

  const resetSharingState = useCallback(() => {
    setSharingState({
      isSharing: false,
      progress: '',
      error: null,
      success: false
    });
  }, []);

  return {
    // State
    sharingState,
    
    // Actions
    shareFile,
    validateAddress,
    checkExistingAccess,
    resetSharingState,
    
    // Utilities
    isSharing: sharingState.isSharing || isPending || isConfirming
  };
};
