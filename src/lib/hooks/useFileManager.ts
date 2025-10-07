import { useState, useCallback, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  getAccessibleFiles, 
  downloadEncryptedFile, 
  deleteFile,
  getEncryptedKeyForUser,
  FileWithAccess 
} from '../../utils/file';
import { decryptFileWithKey, decryptKeyForWallet } from '../crypto';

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

      // Decrypt file key
      setDownloadState(prev => ({ ...prev, progress: 'Decrypting access key...' }));
      const fileKey = decryptKeyForWallet(encryptedKey, address);

      // Download encrypted file
      setDownloadState(prev => ({ ...prev, progress: 'Downloading file...' }));
      const encryptedContent = await downloadEncryptedFile(file.file_path);

      // Decrypt file
      setDownloadState(prev => ({ ...prev, progress: 'Decrypting file...' }));
      const decryptedBlob = decryptFileWithKey(encryptedContent, fileKey, {
        id: file.id,
        name: file.file_name,
        type: file.file_type,
        size: file.file_size,
        hash: file.file_hash
      });

      // Trigger download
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

    try {
      // Delete file and all associated data
      await deleteFile(file.id);
      
      // Refresh file list
      await loadFiles();
      
      return true;
    } catch (error) {
      console.error('Delete failed:', error);
      return false;
    }
  }, [address, loadFiles]);

  // Refresh files
  const refreshFiles = useCallback(() => {
    loadFiles();
  }, [loadFiles]);

  // Auto-load files when address changes
  useEffect(() => {
    if (address) {
      loadFiles();
    }
  }, [address, loadFiles]);

  return {
    // State
    files: state.files,
    isLoading: state.isLoading,
    error: state.error,
    lastRefresh: state.lastRefresh,
    
    // Download state
    downloadState,
    
    // Actions
    loadFiles,
    downloadFile,
    deleteFile: deleteFileAction,
    refreshFiles,
    
    // Utilities
    resetDownloadState: () => setDownloadState({ isDownloading: false, progress: '', error: null })
  };
};
