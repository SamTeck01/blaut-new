import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  Alert01Icon, 
  FolderSecurityIcon, 
  File01Icon, 
  Download01Icon, 
  Clock01Icon,
  User02Icon,
  FavouriteIcon,
  ActivityIcon,
  Loading03Icon,
  ViewIcon,
  CalendarIcon,
  Cancel01Icon,
  ArrowLeft01Icon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useGetEmergencyAccessibleFiles } from '../lib/hooks/useEmergencyAccess';
import { useFileManager } from '../lib/hooks';
import { Header } from './Header';

interface EmergencyFile {
  id: string;
  name: string;
  owner: string;
  ownerNickname?: string;
  size: number;
  type: string;
  uploadedAt: string;
  lastAccessed?: string;
  isUrgent?: boolean;
}

interface EmergencyDashboardProps {
  onBack?: () => void;
}

export const EmergencyDashboard: React.FC<EmergencyDashboardProps> = ({ onBack }) => {
  const { address } = useAccount();
  const [emergencyFiles, setEmergencyFiles] = useState<EmergencyFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<EmergencyFile | null>(null);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  // Contract hooks
  const { data: emergencyFileIds, isLoading: loadingFileIds } = useGetEmergencyAccessibleFiles(address);
  const { files, downloadFile } = useFileManager();

  // Load emergency files from contract and match with database files
  useEffect(() => {
    if (emergencyFileIds && Array.isArray(emergencyFileIds) && files) {
      const emergencyFilesData = emergencyFileIds
        .map((fileId: bigint) => {
          // Find the corresponding file in the database
          const dbFile = files.find((f: any) => f.contract_file_id === Number(fileId));
          if (dbFile) {
            return {
              id: dbFile.id,
              name: dbFile.file_name,
              owner: dbFile.uploader_address,
              ownerNickname: undefined, // We don't store nicknames
              size: dbFile.file_size,
              type: dbFile.file_type,
              uploadedAt: dbFile.created_at,
              lastAccessed: undefined,
              isUrgent: dbFile.file_name.toLowerCase().includes('urgent') || 
                       dbFile.file_name.toLowerCase().includes('emergency')
            };
          }
          return null;
        })
        .filter(Boolean) as EmergencyFile[];
      
      setEmergencyFiles(emergencyFilesData);
    }
  }, [emergencyFileIds, files]);

  const handleDownload = async (file: EmergencyFile) => {
    setIsDownloading(file.id);
    try {
      // Find the corresponding file in the files array
      const dbFile = files?.find((f: any) => f.id === file.id);
      if (dbFile) {
        await downloadFile(dbFile);
        
        // Update last accessed time
        setEmergencyFiles(files => 
          files.map(f => 
            f.id === file.id 
              ? { ...f, lastAccessed: new Date().toISOString() }
              : f
          )
        );
        
        console.log('Downloaded:', file.name);
      } else {
        throw new Error('File not found in database');
      }
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsDownloading(null);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!address) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-card rounded-lg border border-border p-6 text-center">
          <Icon icon={FolderSecurityIcon} className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Emergency Access Dashboard
          </h3>
          <p className="text-muted-foreground">
            Please connect your wallet to view emergency accessible files.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Breadcrumb */}
        {onBack && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <button onClick={onBack} className="hover:text-foreground transition-colors">
              Emergency Access
            </button>
            <span>›</span>
            <span className="text-foreground">Dashboard</span>
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {onBack && (
                <button
                  onClick={onBack}
                  className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
                  title="Back to Emergency Access"
                >
                  <Icon icon={ArrowLeft01Icon} className="w-5 h-5 text-muted-foreground" />
                </button>
              )}
              <div className="relative">
                <Icon icon={Alert01Icon} className="w-8 h-8 text-red-500" />
                <Icon icon={ActivityIcon} className="w-4 h-4 text-red-600 absolute -top-1 -right-1 animate-pulse" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Emergency Access Dashboard
                </h2>
                <p className="text-muted-foreground">
                  Files you can access during medical emergencies
                </p>
              </div>
            </div>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2 text-red-600">
            <Icon icon={FavouriteIcon} className="w-4 h-4" />
            <span>Emergency Responder Status: Active</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Icon icon={File01Icon} className="w-4 h-4" />
            <span>Accessible Files: {emergencyFiles.length}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Icon icon={Clock01Icon} className="w-4 h-4" />
            <span>Last Updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Files List */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center gap-2 mb-4">
          <Icon icon={File01Icon} className="w-5 h-5 text-foreground" />
          <h3 className="text-lg font-semibold text-foreground">
            Emergency Accessible Files
          </h3>
        </div>

        {loadingFileIds ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <Icon icon={Loading03Icon} className="w-6 h-6 animate-spin text-blue-600" />
              <span className="text-muted-foreground">Loading emergency files...</span>
            </div>
          </div>
        ) : emergencyFiles.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Icon icon={FolderSecurityIcon} className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-lg font-medium mb-2">No Emergency Files Available</p>
            <p className="text-sm">
              No patients have granted you emergency access to their files yet.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {emergencyFiles.map((file) => (
              <div 
                key={file.id} 
                className={`border rounded-lg p-4 transition-all hover:shadow-md ${
                  file.isUrgent 
                    ? 'border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/10' 
                    : 'border-border bg-background'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        file.isUrgent 
                          ? 'bg-red-100 dark:bg-red-900/30' 
                          : 'bg-blue-100 dark:bg-blue-900/30'
                      }`}>
                        <Icon icon={File01Icon} className={`w-5 h-5 ${
                          file.isUrgent ? 'text-red-600' : 'text-blue-600'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-foreground">{file.name}</h4>
                          {file.isUrgent && (
                            <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 text-xs rounded-full">
                              Urgent
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <div className="flex items-center gap-1">
                            <Icon icon={User02Icon} className="w-3 h-3" />
                            <span>{file.ownerNickname || formatAddress(file.owner)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Icon icon={CalendarIcon} className="w-3 h-3" />
                            <span>{formatDate(file.uploadedAt)}</span>
                          </div>
                          <span>{formatFileSize(file.size)}</span>
                        </div>
                        {file.lastAccessed && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Last accessed: {formatDate(file.lastAccessed)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedFile(file)}
                      className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                    >
                      <Icon icon={ViewIcon} className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(file)}
                      disabled={isDownloading === file.id}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                        file.isUrgent
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {isDownloading === file.id ? (
                        <>
                          <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Icon icon={Download01Icon} className="w-4 h-4" />
                          Download
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* File Details Modal */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-lg border border-border p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">File Details</h3>
              <button
                onClick={() => setSelectedFile(null)}
                className="p-1 hover:bg-muted/50 rounded"
              >
                <Icon icon={Cancel01Icon} className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium text-foreground">File Name:</p>
                <p className="text-muted-foreground">{selectedFile.name}</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Owner:</p>
                <p className="text-muted-foreground">
                  {selectedFile.ownerNickname || formatAddress(selectedFile.owner)}
                </p>
              </div>
              <div>
                <p className="font-medium text-foreground">Size:</p>
                <p className="text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Uploaded:</p>
                <p className="text-muted-foreground">{formatDate(selectedFile.uploadedAt)}</p>
              </div>
              {selectedFile.lastAccessed && (
                <div>
                  <p className="font-medium text-foreground">Last Accessed:</p>
                  <p className="text-muted-foreground">{formatDate(selectedFile.lastAccessed)}</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => handleDownload(selectedFile)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Icon icon={Download01Icon} className="w-4 h-4" />
                Download
              </button>
              <button
                onClick={() => setSelectedFile(null)}
                className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-muted/50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compliance Notice */}
      <div className="bg-muted/30 rounded-lg p-4 text-xs text-muted-foreground">
        <p className="font-medium mb-2">Emergency Access Compliance Notice:</p>
        <p>
          You are accessing these files under emergency medical protocols. All access is logged 
          on the blockchain for audit purposes. Use this access responsibly and only during 
          legitimate medical emergencies. Unauthorized or inappropriate access may result in 
          legal consequences.
        </p>
      </div>
      </div>
    </div>
  );
};
