import { useState, useCallback, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  getAccessibleFolders,
  getFilesInFolder,
  getSubfolders,
  createFolder,
  renameFolder,
  deleteFolder,
  shareFolderWithUser,
  revokeFolderAccess,
  getFolderPath,
  moveFolder,
  FolderWithAccess
} from '../../utils/folder';

export interface FolderManagerState {
  folders: FolderWithAccess[];
  currentFolder: FolderWithAccess | null;
  currentFolderFiles: any[];
  subfolders: FolderWithAccess[];
  breadcrumb: string;
  isLoading: boolean;
  error: string | null;
  lastRefresh: Date | null;
}

export interface FolderOperationState {
  isProcessing: boolean;
  error: string | null;
  success: boolean;
}

export const useFolderManager = () => {
  const { address } = useAccount();
  
  const [state, setState] = useState<FolderManagerState>({
    folders: [],
    currentFolder: null,
    currentFolderFiles: [],
    subfolders: [],
    breadcrumb: '',
    isLoading: false,
    error: null,
    lastRefresh: null
  });

  const [operationState, setOperationState] = useState<FolderOperationState>({
    isProcessing: false,
    error: null,
    success: false
  });

  // Load all accessible folders
  const loadFolders = useCallback(async () => {
    if (!address) {
      setState(prev => ({ ...prev, folders: [], error: 'Wallet not connected' }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const folders = await getAccessibleFolders(address);
      setState(prev => ({
        ...prev,
        folders,
        isLoading: false,
        lastRefresh: new Date()
      }));
    } catch (error) {
      console.error('Failed to load folders:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load folders'
      }));
    }
  }, [address]);

  // Navigate to a specific folder
  const navigateToFolder = useCallback(async (folder: FolderWithAccess | null) => {
    if (!address) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      let files: any[] = [];
      let subfolders: FolderWithAccess[] = [];
      let breadcrumb = '';

      if (folder) {
        // Get files in the folder
        files = await getFilesInFolder(folder.id, address);
        
        // Get subfolders
        subfolders = await getSubfolders(folder.id, address);
        
        // Get breadcrumb path
        breadcrumb = await getFolderPath(folder.id);
      } else {
        // Root level - get root folders and files without folder_id
        subfolders = await getSubfolders(null, address);
        // Files in root will be handled by the main file manager
      }

      setState(prev => ({
        ...prev,
        currentFolder: folder,
        currentFolderFiles: files,
        subfolders,
        breadcrumb,
        isLoading: false
      }));
    } catch (error) {
      console.error('Failed to navigate to folder:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to navigate to folder'
      }));
    }
  }, [address]);

  // Create a new folder
  const createNewFolder = useCallback(async (
    name: string, 
    parentFolderId?: string | null
  ): Promise<string | null> => {
    if (!address) {
      setOperationState({ isProcessing: false, error: 'Wallet not connected', success: false });
      return null;
    }

    setOperationState({ isProcessing: true, error: null, success: false });

    try {
      const folderId = await createFolder(name, address, parentFolderId);
      
      // Refresh folders and current view
      await loadFolders();
      if (state.currentFolder) {
        await navigateToFolder(state.currentFolder);
      }

      setOperationState({ isProcessing: false, error: null, success: true });
      return folderId;
    } catch (error) {
      console.error('Failed to create folder:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create folder';
      setOperationState({ isProcessing: false, error: errorMessage, success: false });
      return null;
    }
  }, [address, loadFolders, navigateToFolder, state.currentFolder]);

  // Rename a folder
  const renameFolderAction = useCallback(async (
    folderId: string, 
    newName: string
  ): Promise<boolean> => {
    if (!address) return false;

    setOperationState({ isProcessing: true, error: null, success: false });

    try {
      await renameFolder(folderId, newName, address);
      
      // Refresh folders and current view
      await loadFolders();
      if (state.currentFolder) {
        await navigateToFolder(state.currentFolder);
      }

      setOperationState({ isProcessing: false, error: null, success: true });
      return true;
    } catch (error) {
      console.error('Failed to rename folder:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to rename folder';
      setOperationState({ isProcessing: false, error: errorMessage, success: false });
      return false;
    }
  }, [address, loadFolders, navigateToFolder, state.currentFolder]);

  // Delete a folder
  const deleteFolderAction = useCallback(async (folderId: string): Promise<boolean> => {
    if (!address) return false;

    setOperationState({ isProcessing: true, error: null, success: false });

    try {
      await deleteFolder(folderId, address);
      
      // Refresh folders and navigate to parent if we were in the deleted folder
      await loadFolders();
      if (state.currentFolder?.id === folderId) {
        await navigateToFolder(null); // Go to root
      } else if (state.currentFolder) {
        await navigateToFolder(state.currentFolder);
      }

      setOperationState({ isProcessing: false, error: null, success: true });
      return true;
    } catch (error) {
      console.error('Failed to delete folder:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete folder';
      setOperationState({ isProcessing: false, error: errorMessage, success: false });
      return false;
    }
  }, [address, loadFolders, navigateToFolder, state.currentFolder]);

  // Share folder with another user
  const shareFolderAction = useCallback(async (
    folderId: string,
    targetAddress: string,
    permission: 'read' | 'write' | 'admin' = 'read'
  ): Promise<boolean> => {
    if (!address) return false;

    setOperationState({ isProcessing: true, error: null, success: false });

    try {
      await shareFolderWithUser(folderId, targetAddress, permission, address);
      
      setOperationState({ isProcessing: false, error: null, success: true });
      return true;
    } catch (error) {
      console.error('Failed to share folder:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to share folder';
      setOperationState({ isProcessing: false, error: errorMessage, success: false });
      return false;
    }
  }, [address]);

  // Revoke folder access
  const revokeFolderAccessAction = useCallback(async (
    folderId: string,
    userAddress: string
  ): Promise<boolean> => {
    if (!address) return false;

    setOperationState({ isProcessing: true, error: null, success: false });

    try {
      await revokeFolderAccess(folderId, userAddress);
      
      setOperationState({ isProcessing: false, error: null, success: true });
      return true;
    } catch (error) {
      console.error('Failed to revoke folder access:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to revoke folder access';
      setOperationState({ isProcessing: false, error: errorMessage, success: false });
      return false;
    }
  }, [address]);

  // Move folder
  const moveFolderAction = useCallback(async (
    folderId: string,
    newParentId: string | null
  ): Promise<boolean> => {
    if (!address) return false;

    setOperationState({ isProcessing: true, error: null, success: false });

    try {
      await moveFolder(folderId, newParentId, address);
      
      // Refresh folders and current view
      await loadFolders();
      if (state.currentFolder) {
        await navigateToFolder(state.currentFolder);
      }

      setOperationState({ isProcessing: false, error: null, success: true });
      return true;
    } catch (error) {
      console.error('Failed to move folder:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to move folder';
      setOperationState({ isProcessing: false, error: errorMessage, success: false });
      return false;
    }
  }, [address, loadFolders, navigateToFolder, state.currentFolder]);

  // Reset operation state
  const resetOperationState = useCallback(() => {
    setOperationState({ isProcessing: false, error: null, success: false });
  }, []);

  // Auto-load folders when address changes
  useEffect(() => {
    if (address) {
      loadFolders();
      // Also navigate to root to load subfolders
      navigateToFolder(null);
    }
  }, [address, loadFolders, navigateToFolder]);

  return {
    // State
    ...state,
    operationState,
    
    // Actions
    loadFolders,
    navigateToFolder,
    createFolder: createNewFolder,
    renameFolder: renameFolderAction,
    deleteFolder: deleteFolderAction,
    shareFolder: shareFolderAction,
    revokeFolderAccess: revokeFolderAccessAction,
    moveFolder: moveFolderAction,
    resetOperationState,
    
    // Utilities
    refreshCurrentFolder: () => navigateToFolder(state.currentFolder),
    goToRoot: () => navigateToFolder(null)
  };
};
