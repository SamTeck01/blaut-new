import { useState, useCallback } from 'react';
import { useAccount } from 'wagmi';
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
  
  const [sharingState, setSharingState] = useState<SharingState>({
    isSharing: false,
    progress: '',
    error: null,
    success: false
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

    setSharingState({ isSharing: true, progress: 'Starting file sharing...', error: null, success: false });

    try {
      // Step 1: Get the file key for the current user (owner)
      setSharingState(prev => ({ ...prev, progress: 'Retrieving your file key...' }));
      const ownerEncryptedKey = await getEncryptedKeyForUser(file.id, address);
      if (!ownerEncryptedKey) {
        throw new Error('Could not retrieve your file key');
      }

      // Step 2: Decrypt the file key with owner's wallet
      setSharingState(prev => ({ ...prev, progress: 'Decrypting file key...' }));
      const fileKey = decryptKeyForWallet(ownerEncryptedKey, address);

      // Step 3: Encrypt the file key for the new user
      setSharingState(prev => ({ ...prev, progress: 'Encrypting key for new user...' }));
      const encryptedKeyForNewUser = encryptKeyForWallet(fileKey, newUserAddress);

      // Step 4: Grant access in database
      setSharingState(prev => ({ ...prev, progress: 'Granting access permissions...' }));
      await grantFileAccess(file.id, newUserAddress, encryptedKeyForNewUser, address);

      setSharingState({ 
        isSharing: false, 
        progress: `File shared successfully with ${newUserAddress.slice(0, 6)}...${newUserAddress.slice(-4)} 🎉`, 
        error: null, 
        success: true 
      });

      return true;

    } catch (error) {
      console.error('Sharing failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Sharing failed';
      setSharingState({ isSharing: false, progress: '', error: errorMessage, success: false });
      return false;
    }
  }, [address, validateAddress, checkExistingAccess]);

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
    isSharing: sharingState.isSharing
  };
};
