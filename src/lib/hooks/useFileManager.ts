import { useState, useCallback, useEffect } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { 
  getAccessibleFiles, 
  downloadEncryptedFile, 
  deleteFile,
  renameFile,
  getEncryptedKeyForUser,
  FileWithAccess 
} from '../../utils/file';
import { decryptFileWithKey, decryptKeyForWallet } from '../crypto';
import { useBlockchainTransaction } from './useBlockchainTransaction';

export interface FileManagerState {
  files: FileWithAccess[];
  isLoading: boolean;
  error: string | null;
  lastRefresh: Date | null;
}

export interface DownloadState {
  isDownloading: boolean;
  progress: string;
  error: string | null;
}

export const useFileManager = () => {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const blockchain = useBlockchainTransaction();
  
  const [state, setState] = useState<FileManagerState>({
    files: [],
    isLoading: false,
    error: null,
    lastRefresh: null
  });

  const [downloadState, setDownloadState] = useState<DownloadState>({
    isDownloading: false,
    progress: '',
    error: null
  });

  // Load files
  const loadFiles = useCallback(async () => {
    if (!address) {
      setState(prev => ({ ...prev, files: [], error: 'Wallet not connected' }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const files = await getAccessibleFiles(address);
      setState(prev => ({
        ...prev,
        files,
        isLoading: false,
        lastRefresh: new Date()
      }));
    } catch (error) {
      console.error('Failed to load files:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load files'
      }));
    }
  }, [address]);

  // Download file
  const downloadFile = useCallback(async (file: FileWithAccess): Promise<boolean> => {
    if (!address) {
      setDownloadState({ isDownloading: false, progress: '', error: 'Wallet not connected' });
      return false;
    }

    setDownloadState({ isDownloading: true, progress: 'Starting download...', error: null });

    try {
      // Get user's encrypted key
      setDownloadState(prev => ({ ...prev, progress: 'Retrieving access key...' }));
      const encryptedKey = await getEncryptedKeyForUser(file.id, address);
      if (!encryptedKey) {
        throw new Error('You do not have access to this file');
      }

      setDownloadState(prev => ({ ...prev, progress: 'Decrypting access key...' }));
      const fileKey = await decryptKeyForWallet(encryptedKey, address, signMessageAsync);

      setDownloadState(prev => ({ ...prev, progress: 'Downloading file...' }));
      const encryptedContent = await downloadEncryptedFile(file.file_path);

      setDownloadState(prev => ({ ...prev, progress: 'Decrypting file...' }));
      const decryptedBlob = decryptFileWithKey(encryptedContent, fileKey, {
        id: file.id,
        name: file.file_name,
        type: file.file_type,
        size: file.file_size,
        hash: file.file_hash
      });

      setDownloadState(prev => ({ ...prev, progress: 'Preparing download...' }));
      const url = URL.createObjectURL(decryptedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadState({ isDownloading: false, progress: 'Download complete! 🎉', error: null });
      return true;

    } catch (error) {
      console.error('Download failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Download failed';
      setDownloadState({ isDownloading: false, progress: '', error: errorMessage });
      return false;
    }
  }, [address]);

  // Delete file
  const deleteFileAction = useCallback(async (file: FileWithAccess): Promise<boolean> => {
    if (!address) return false;

    console.log('🗑️ DELETE FILE DEBUG:', {
      fileId: file.id,
      fileName: file.file_name,
      contractFileId: file.contract_file_id,
      hasContractId: !!file.contract_file_id
    });

    try {
      if (file.contract_file_id !== null && file.contract_file_id !== undefined) {
        console.log('🔗 File has contract_file_id, executing blockchain transaction first:', file.contract_file_id);
        
        const success = await blockchain.deleteFileOnBlockchain(file.contract_file_id, async () => {
          console.log('🗄️ Blockchain confirmed! Now deleting from database...');
          await deleteFile(file.id);
          await loadFiles();
        });

        if (!success) {
          throw new Error('Blockchain transaction failed or was cancelled');
        }
      } else {
        console.log('⚠️ File has no contract_file_id, database-only operation');
        console.log('⚠️ This means the file was uploaded before V2 integration');
        
        await deleteFile(file.id);
        await loadFiles();
      }
      
      console.log('✅ File deletion completed successfully');
      return true;
    } catch (error) {
      console.error('❌ Delete failed:', error);
      return false;
    }
  }, [address, loadFiles, blockchain]);

  // Rename file
  const renameFileAction = useCallback(async (fileId: string, newName: string): Promise<boolean> => {
    if (!address) return false;

    try {
      // Find the file to get contract_file_id
      const file = state.files.find(f => f.id === fileId);
      
      console.log('✏️ RENAME FILE DEBUG:', {
        fileId,
        newName,
        file: file ? {
          id: file.id,
          name: file.file_name,
          contractFileId: file.contract_file_id,
          hasContractId: !!file.contract_file_id
        } : 'FILE_NOT_FOUND'
      });
      
      if (!file) {
        throw new Error('File not found in state');
      }
      
      if (file.contract_file_id !== null && file.contract_file_id !== undefined) {
        console.log('🔗 File has contract_file_id, executing blockchain transaction first:', file.contract_file_id);
        const newHash = `renamed_${Date.now()}_${newName}`;
        
        const success = await blockchain.updateFileHashOnBlockchain(file.contract_file_id, newHash, async () => {
          console.log('🗄️ Blockchain confirmed! Now updating database...');
          await renameFile(fileId, newName, address);
          await loadFiles();
        });

        if (!success) {
          throw new Error('Blockchain transaction failed or was cancelled');
        }
      } else {
        console.log('⚠️ File has no contract_file_id, database-only operation');
        console.log('⚠️ This means the file was uploaded before V2 integration');
        
        await renameFile(fileId, newName, address);
        await loadFiles();
      }
      
      console.log('✅ File rename completed successfully');
      return true;
    } catch (error) {
      console.error('❌ Rename failed:', error);
      return false;
    }
  }, [address, loadFiles, blockchain, state.files]);

  const refreshFiles = useCallback(() => {
    loadFiles();
  }, [loadFiles]);

  useEffect(() => {
    if (address) {
      loadFiles();
    }
  }, [address, loadFiles]);

  return {
    files: state.files,
    isLoading: state.isLoading,
    error: state.error,
    lastRefresh: state.lastRefresh,
    
    downloadState,
    
    loadFiles,
    downloadFile,
    deleteFile: deleteFileAction,
    renameFile: renameFileAction,
    refreshFiles,
    
    isBlockchainPending: blockchain.state.isPending,
    isBlockchainLoading: blockchain.state.isLoading,
    blockchainError: blockchain.state.error
  };
};
