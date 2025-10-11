import { useState } from 'react';
import { useFileSharing } from '../lib/hooks/useFileSharing';
import { FileWithAccess } from '../utils/file';

/**
 * Hook to handle file sharing with proper blockchain integration
 */
export const useFileSharingHandler = () => {
  const { shareFile, sharingState, resetSharingState } = useFileSharing();
  const [shareError, setShareError] = useState<string | null>(null);

  const handleShareFile = async (
    file: FileWithAccess,
    targetAddress: string
  ): Promise<boolean> => {
    setShareError(null);

    try {
      console.log('🚀 Starting file share process...');
      console.log('  File:', file.file_name);
      console.log('  File ID:', file.id);
      console.log('  Contract File ID:', file.contract_file_id);
      console.log('  Target Address:', targetAddress);

      // Validate file has contract_file_id
      if (!file.contract_file_id) {
        setShareError('This file must be on the blockchain before sharing. Please re-upload it.');
        return false;
      }

      // Share the file
      const success = await shareFile(file, targetAddress);

      if (!success && sharingState.error) {
        setShareError(sharingState.error);
      }

      return success;
    } catch (error) {
      console.error('❌ Share handler error:', error);
      const message = error instanceof Error ? error.message : 'Failed to share file';
      setShareError(message);
      return false;
    }
  };

  return {
    handleShareFile,
    sharingState,
    shareError,
    resetSharingState,
    isSharing: sharingState.isSharing
  };
};

/**
 * Example usage in DashboardUI:
 * 
 * const { handleShareFile, sharingState, shareError } = useFileSharingHandler();
 * 
 * // When user clicks share button:
 * const onShare = async (targetAddress: string) => {
 *   if (!selectedFile) return;
 *   
 *   const success = await handleShareFile(selectedFile, targetAddress);
 *   
 *   if (success) {
 *     // Show success message
 *     // Refresh file list
 *     refreshFiles();
 *   }
 * };
 */

// Helper component for sharing progress/status display
export const SharingStatusDisplay: React.FC<{
  sharingState: { isSharing: boolean; progress: string; error: string | null; success: boolean };
  shareError: string | null;
}> = ({ sharingState, shareError }) => {
  if (sharingState.isSharing) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <div>
            <p className="font-medium text-blue-900 dark:text-blue-100">Sharing file...</p>
            <p className="text-sm text-blue-700 dark:text-blue-300">{sharingState.progress}</p>
          </div>
        </div>
      </div>
    );
  }

  if (sharingState.success) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-lg">
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <div>
            <p className="font-medium text-green-900 dark:text-green-100">Success!</p>
            <p className="text-sm text-green-700 dark:text-green-300">{sharingState.progress}</p>
          </div>
        </div>
      </div>
    );
  }

  if (shareError || sharingState.error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-lg">
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          <div>
            <p className="font-medium text-red-900 dark:text-red-100">Sharing Failed</p>
            <p className="text-sm text-red-700 dark:text-red-300">
              {shareError || sharingState.error}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};