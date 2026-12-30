import { useState, useCallback } from 'react';
import { useAccount, useWriteContract, useSignMessage } from 'wagmi';
import { 
  uploadEncryptedFileToStorage, 
  saveFileMetadata, 
  saveFileAccess,
  updateFileContractId
} from '../../utils/file';
import { encryptKeyForWallet, validateFile, encryptFileWithKey, generateFileKey } from '../crypto';
import { useFileCount } from './useContractRead';
import { abi, CONTRACT_ADDRESS } from '../../constant';

export interface UploadProgress {
  step: string;
  progress: number;
  isUploading: boolean;
  error: string | null;
  success: boolean;
}

export const useFileUpload = () => {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const { signMessageAsync } = useSignMessage();
  const { data: currentFileCount, refetch: refetchFileCount } = useFileCount();
  
  const [uploadState, setUploadState] = useState<UploadProgress>({
    step: '',
    progress: 0,
    isUploading: false,
    error: null,
    success: false
  });

  const updateProgress = useCallback((step: string, progress: number, error?: string) => {
    setUploadState(prev => ({
      ...prev,
      step,
      progress,
      isUploading: progress < 100 && !error,
      success: progress === 100 && !error
    }));
  }, []);

  const uploadFile = useCallback(async (file: File, folderId?: string, isEmergencyAccessible: boolean = false): Promise<string | null> => {
    if (!address) {
      updateProgress('Error', 0, 'Wallet not connected');
      return null;
    }

    try {
      // Step 1: Validate file
      updateProgress('Validating file...', 10);
      const validation = validateFile(file);
      if (!validation.isValid) {
        throw new Error(validation.message);
      }

      // Step 2: Generate encryption key
      updateProgress('Generating encryption key...', 20);
      const fileKey = generateFileKey();

      // Step 3: Encrypt file
      updateProgress('Encrypting file...', 30);
      const encryptedData = await encryptFileWithKey(file, fileKey);

      // Step 4: Upload to storage
      updateProgress('Uploading to secure storage...', 50);
      const filePath = await uploadEncryptedFileToStorage(encryptedData);

      // Step 5: Save metadata to database (with folder support)
      updateProgress('Saving file metadata...', 70);
      const fileId = await saveFileMetadata(
        encryptedData.metadata,
        filePath,
        address,
        undefined, // contractFileId
        folderId
      );

      // Step 6: Encrypt and save access key for uploader
      updateProgress('Requesting wallet signature for secure encryption...', 80);
      
      // Small delay to ensure progress update is visible before signature request
      await new Promise(resolve => setTimeout(resolve, 500));
      
      let encryptedKeyForUploader: string;
      try {
        encryptedKeyForUploader = await encryptKeyForWallet(fileKey, address, signMessageAsync);
      } catch (signError) {
        console.error('Signature failed:', signError);
        if (signError instanceof Error && signError.message.includes('User rejected')) {
          throw new Error('Upload cancelled: Wallet signature is required for secure file encryption');
        }
        throw new Error('Failed to get wallet signature. Please try again and approve the signature request in your wallet.');
      }
      
      updateProgress('Saving access permissions...', 85);
      await saveFileAccess(fileId, address, encryptedKeyForUploader, address);

      // Step 7: Get contract file ID before upload (this will be the ID of our file)
      const contractFileId = currentFileCount ? Number(currentFileCount) : 0;
      
      // Step 8: Record on blockchain and WAIT for transaction
      updateProgress('Preparing blockchain transaction...', 90);
      
      try {
        const txHash = await writeContractAsync({
          address: CONTRACT_ADDRESS as `0x${string}`,
          abi,
          functionName: 'uploadFile',
          args: [encryptedData.metadata.hash, [address as `0x${string}`], [encryptedKeyForUploader], isEmergencyAccessible],
        });

        console.log('✅ Blockchain transaction submitted:', txHash);
        updateProgress('Blockchain transaction confirmed!', 95);
      } catch (blockchainError) {
        console.error('Blockchain transaction failed:', blockchainError);
        if (blockchainError instanceof Error && blockchainError.message.includes('User rejected')) {
          throw new Error('Upload cancelled: Blockchain transaction is required to secure your file');
        }
        throw new Error('Failed to record file on blockchain. Please try again and approve the transaction in your wallet.');
      }

      // Step 9: Update database with contract file ID after blockchain confirmation
      updateProgress('Finalizing upload...', 97);
      try {
        await updateFileContractId(fileId, contractFileId);
        console.log('✅ Database updated with contract file ID:', contractFileId);
      } catch (contractError) {
        console.warn('Failed to update contract file ID:', contractError);
        // Don't fail the entire upload for this
      }

      // Refetch file count for next upload
      await refetchFileCount();

      updateProgress('Upload complete! 🎉', 100);
      return fileId;

    } catch (error) {
      console.error('Upload failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      updateProgress('Upload failed', 0, errorMessage);
      return null;
    }
  }, [address, writeContractAsync, updateProgress, currentFileCount, refetchFileCount]);

  const resetUpload = useCallback(() => {
    setUploadState({
      step: '',
      progress: 0,
      isUploading: false,
      error: null,
      success: false
    });
  }, []);

  return {
    uploadFile,
    uploadState,
    resetUpload,
    isUploading: uploadState.isUploading
  };
};
