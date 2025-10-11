import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  FolderSecurityIcon, 
  File01Icon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  Loading03Icon,
  Alert01Icon,
  ViewIcon,
  ViewOffSlashIcon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useEmergencyAccess } from '../lib/hooks/useEmergencyAccess';
import { getAccessibleFiles } from '../utils/file';
import { 
  markFileAsEmergencyInDB, 
  unmarkFileAsEmergencyInDB, 
  isFileEmergencyAccessible
} from '../utils/emergencyAccess';

interface FileItem {
  id: number;
  file_name: string;
  file_size: number;
  created_at: string;
  contract_file_id?: number;
  is_emergency_accessible?: boolean;
}

interface EmergencyFileManagerProps {
  onBack?: () => void;
}

export const EmergencyFileManager: React.FC<EmergencyFileManagerProps> = () => {
  const { address } = useAccount();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [processingFiles, setProcessingFiles] = useState<Set<number>>(new Set());

  const { markFileAsEmergency, unmarkFileAsEmergency } = useEmergencyAccess();

  // Load user's files with emergency status
  useEffect(() => {
    const loadFiles = async () => {
      if (!address) return;
      
      try {
        setLoading(true);
        const userFiles = await getAccessibleFiles(address);
        const filesWithContracts = userFiles.filter(f => f.contract_file_id);
        
        // Check emergency status for each file
        const filesWithEmergencyStatus = await Promise.all(
          filesWithContracts.map(async (file: any) => {
            try {
              const isEmergency = await isFileEmergencyAccessible(file.id);
              return { ...File01Icon, is_emergency_accessible: isEmergency };
            } catch (error) {
              console.error(`Failed to check emergency status for file ${file.id}:`, error);
              return { ...File01Icon, is_emergency_accessible: false };
            }
          })
        );
        
        setFiles(filesWithEmergencyStatus);
      } catch (error) {
        console.error('Failed to load files:', error);
        setMessage({ type: 'error', text: 'Failed to load files' });
      } finally {
        setLoading(false);
      }
    };

    loadFiles();
  }, [address]);

  // Auto-clear messages
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleToggleEmergencyAccess = async (file: FileItem, isCurrentlyEmergency: boolean) => {
    if (!file.contract_file_id || !address) {
      setMessage({ type: 'error', text: 'File not found on blockchain or wallet not connected' });
      return;
    }

    setProcessingFiles(prev => new Set(prev).add(file.id));

    try {
      if (isCurrentlyEmergency) {
        // Remove from blockchain first
        await unmarkFileAsEmergency(file.contract_file_id);
        // Then update database
        await unmarkFileAsEmergencyInDB(file.id);
        setMessage({ type: 'success', text: `Removed emergency access from ${file.file_name}` });
      } else {
        // Add to blockchain first
        await markFileAsEmergency(file.contract_file_id);
        // Then update database
        await markFileAsEmergencyInDB(file.id, file.contract_file_id, address);
        setMessage({ type: 'success', text: `Added emergency access to ${file.file_name}` });
      }

      // Update local state immediately
      setFiles(prevFiles => 
        prevFiles.map(f => 
          f.id === file.id 
            ? { ...f, is_emergency_accessible: !isCurrentlyEmergency }
            : f
        )
      );
    } catch (error) {
      console.error('Failed to toggle emergency access:', error);
      setMessage({ type: 'error', text: 'Failed to update emergency access' });
    } finally {
      setProcessingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(file.id);
        return newSet;
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Icon icon={FolderSecurityIcon} className="w-6 h-6 text-blue-500" />
          <div>
            <h3 className="text-xl font-semibold text-foreground">
              Emergency File Access
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose which files emergency responders can access
            </p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <Icon icon={Alert01Icon} className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800 dark:text-blue-200">
            <p className="font-medium mb-1">How Emergency File Access Works:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Mark specific files as "emergency accessible"</li>
              <li>Only these files will be available to your emergency responders</li>
              <li>Emergency responders cannot access your entire vault</li>
              <li>You can add/remove emergency access at any time</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`rounded-lg border p-4 mb-4 ${
          message.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200' 
            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
            ) : (
              <Icon icon={Cancel01Icon} className="w-4 h-4" />
            )}
            <span className="text-sm">{message.text}</span>
          </div>
        </div>
      )}

      {/* Files List */}
      {loading ? (
        <div className="text-center py-8">
          <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" />
          <p className="text-muted-foreground">Loading your files...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Icon icon={File01Icon} className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No files available for emergency access</p>
          <p className="text-sm">Upload some files first to manage emergency access</p>
        </div>
      ) : (
        <div className="space-y-3">
          {files.map((file) => (
            <EmergencyFileItem
              key={file.id}
              file={File01Icon}
              onToggle={handleToggleEmergencyAccess}
              isProcessing={processingFiles.has(file.id)}
              formatFileSize={formatFileSize}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface EmergencyFileItemProps {
  file: FileItem;
  onToggle: (file: FileItem, isCurrentlyEmergency: boolean) => void;
  isProcessing: boolean;
  formatFileSize: (bytes: number) => string;
  formatDate: (dateString: string) => string;
}

const EmergencyFileItem: React.FC<EmergencyFileItemProps> = ({
  File01Icon,
  onToggle,
  isProcessing,
  formatFileSize,
  formatDate
}) => {
  // Use the emergency status from the file object directly
  const isEmergencyFile = file.is_emergency_accessible || false;
  const checkingStatus = false; // No need to check since we have the status

  return (
    <div className="flex items-center justify-between p-4 border border-border rounded-lg">
      <div className="flex items-center gap-3 flex-1">
        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
          <Icon icon={File01Icon} className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <p className="font-medium text-foreground">{file.file_name}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{formatFileSize(file.file_size)}</span>
            <span>Added {formatDate(file.created_at)}</span>
            {isEmergencyFile && (
              <span className="flex items-center gap-1 text-green-600">
                <Icon icon={FolderSecurityIcon} className="w-3 h-3" />
                Emergency Access
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {checkingStatus ? (
          <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin text-muted-foreground" />
        ) : (
          <button
            onClick={() => onToggle(File01Icon, !!isEmergencyFile)}
            disabled={isProcessing}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
              isEmergencyFile
                ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400'
                : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
            } disabled:opacity-50`}
          >
            {isProcessing ? (
              <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
            ) : isEmergencyFile ? (
              <Icon icon={ViewOffSlashIcon} className="w-4 h-4" />
            ) : (
              <Icon icon={ViewIcon} className="w-4 h-4" />
            )}
            <span className="text-sm">
              {isEmergencyFile ? 'Remove Access' : 'Add Access'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
