import React, { useState, useEffect } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { 
  File01Icon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  Loading03Icon,
  ViewIcon,
  ViewOffSlashIcon,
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
  const { signMessageAsync } = useSignMessage();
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
              return { ...file, is_emergency_accessible: isEmergency };
            } catch (error) {
              console.error(`Failed to check emergency status for file ${file.id}:`, error);
              return { ...file, is_emergency_accessible: false };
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
        // FIX: Added missing parameters - convert file.id to string and pass address
        await unmarkFileAsEmergencyInDB(String(file.id), file.contract_file_id, address);
        setMessage({ type: 'success', text: `Removed emergency access from ${file.file_name}` });
      } else {
        // Add to blockchain first
        await markFileAsEmergency(file.contract_file_id);
        // FIX: Convert file.id to string
        await markFileAsEmergencyInDB(String(file.id), file.contract_file_id, address, signMessageAsync);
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
    <div className="space-y-4">
      {/* Message */}
      {message && (
        <div className={`rounded-lg border p-4 ${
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

      {/* Files Table */}
      {loading ? (
        <div className="text-center py-12">
          <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
          <p className="text-muted-foreground">Loading your files...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Icon icon={File01Icon} className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="font-medium mb-2">No files available for emergency access</p>
          <p className="text-sm">Upload some files first to manage emergency access</p>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-[1fr_120px_90px_150px] gap-4 px-6 py-3 bg-muted/30 border-b border-border text-sm font-medium text-muted-foreground">
            <div>File name</div>
            <div>Date added</div>
            <div>Size</div>
            <div>Action</div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-border">
            {files.map((file) => (
              <EmergencyFileItem
                key={file.id}
                file={file}
                onToggle={handleToggleEmergencyAccess}
                isProcessing={processingFiles.has(file.id)}
                formatFileSize={formatFileSize}
                formatDate={formatDate}
              />
            ))}
          </div>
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
  file,
  onToggle,
  isProcessing,
  formatFileSize,
  formatDate
}) => {
  const isEmergencyFile = file.is_emergency_accessible || false;

  // Get file extension for icon color
  const getFileExtension = (filename: string) => {
    return filename.split('.').pop()?.toLowerCase() || '';
  };

  const getFileIconColor = (extension: string) => {
    const colors: { [key: string]: string } = {
      'pdf': 'text-red-500',
      'doc': 'text-blue-500',
      'docx': 'text-blue-500',
      'xls': 'text-green-500',
      'xlsx': 'text-green-500',
      'ppt': 'text-orange-500',
      'pptx': 'text-orange-500',
      'jpg': 'text-purple-500',
      'jpeg': 'text-purple-500',
      'png': 'text-purple-500',
      'zip': 'text-yellow-500',
    };
    return colors[extension] || 'text-blue-500';
  };

  const extension = getFileExtension(file.file_name);
  const iconColor = getFileIconColor(extension);

  return (
    <div className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_120px_90px_150px] gap-x-4 gap-y-1 px-4 md:px-6 py-3 hover:bg-muted/30 transition-colors items-center">
 
      {/* File name with icon */}
      <div className="flex items-center gap-3 min-w-0 col-span-2 md:col-span-1">
        <Icon icon={File01Icon} className={`w-5 h-5 ${iconColor}`} />
        <span className="text-sm text-foreground truncate">{file.file_name}</span>
      </div>

      {/* Date added */}
      <div className="text-sm text-muted-foreground">
        {formatDate(file.created_at)}
      </div>

      {/* Size */}
      <div className="hidden md:block text-sm text-muted-foreground">
        {formatFileSize(file.file_size)}
      </div>

      {/* Action menu */}
      <div className="relative">
        <button
          disabled={isProcessing}
          onClick={() => {
            onToggle(file, isEmergencyFile);
          }}
          className="min-h-11 px-3 text-left text-sm rounded-lg hover:bg-muted disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
        >
          {isEmergencyFile ? (
            <span className='whitespace-nowrap overflow-ellipsis  flex items-center gap-1 text-sm'>
              <Icon icon={ViewOffSlashIcon} className="w-4 h-4 " />
              Remove Access
            </span>
          ) : (
            <span className='text-primary whitespace-nowrap overflow-ellipsis flex items-center gap-1 text-sm'>
              <Icon icon={ViewIcon} className="w-3 h-3 " />
              Add Access
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
