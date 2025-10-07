import { useFileUpload } from './useFileUpload';
import { useFileManager } from './useFileManager';
import { useFileSharing } from './useFileSharing';

/**
 * Master hook that provides all encrypted vault functionality
 * This is the main hook that UI components should use
 */
export const useEncryptedVault = () => {
  const uploadHook = useFileUpload();
  const managerHook = useFileManager();
  const sharingHook = useFileSharing();

  return {
    upload: {
      uploadFile: uploadHook.uploadFile,
      state: uploadHook.uploadState,
      reset: uploadHook.resetUpload,
      isUploading: uploadHook.isUploading
    },

    files: {
      list: managerHook.files,
      isLoading: managerHook.isLoading,
      error: managerHook.error,
      lastRefresh: managerHook.lastRefresh,
      refresh: managerHook.refreshFiles,
      load: managerHook.loadFiles
    },

    download: {
      downloadFile: managerHook.downloadFile,
      state: managerHook.downloadState,
      reset: managerHook.resetDownloadState
    },

    delete: {
      deleteFile: managerHook.deleteFile
    },

    sharing: {
      shareFile: sharingHook.shareFile,
      state: sharingHook.sharingState,
      reset: sharingHook.resetSharingState,
      validateAddress: sharingHook.validateAddress,
      checkExistingAccess: sharingHook.checkExistingAccess,
      isSharing: sharingHook.isSharing
    }
  };
};

export { useFileUpload } from './useFileUpload';
export { useFileManager } from './useFileManager';
export { useFileSharing } from './useFileSharing';
