import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  FolderSecurityIcon, 
  File01Icon,
  Download01Icon,
  Clock01Icon,
  User02Icon,
  Alert01Icon,
  Loading03Icon,
  CheckmarkCircle02Icon,
  Cancel01Icon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Header } from './Header';
import { getEmergencyFilesForResponder } from '../utils/emergencyAccess';

interface EmergencyAccessibleFile {
  id: string;
  file_name: string;
  file_size: number;
  created_at: string;
  uploader_address: string;
  contract_file_id: number;
  is_emergency_accessible: boolean;
  marked_at: string;
}

interface EmergencyResponderViewProps {
  onBack?: () => void;
}

export const EmergencyResponderView: React.FC<EmergencyResponderViewProps> = ({ onBack }) => {
  const { address } = useAccount();
  const [emergencyFiles, setEmergencyFiles] = useState<EmergencyAccessibleFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [downloadingFiles, setDownloadingFiles] = useState<Set<string>>(new Set());

  const loadEmergencyFiles = async (showRefreshing = false) => {
    if (!address) return;

    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      
      const files = await getEmergencyFilesForResponder(address);
      setEmergencyFiles(files);

      if (files.length === 0 && !showRefreshing) {
        setMessage({
          type: 'info',
          text: 'No emergency files available. You may not be authorized as an emergency responder, or no files have been marked for emergency access.'
        });
      } else if (showRefreshing) {
        setMessage({
          type: 'success',
          text: `Refreshed - ${files.length} emergency file${files.length !== 1 ? 's' : ''} available`
        });
      }
    } catch (error) {
      console.error('Failed to load emergency files:', error);
      setMessage({ type: 'error', text: 'Failed to load emergency files' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadEmergencyFiles();
  }, [address]);

  // Auto-clear messages
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleRefresh = () => {
    loadEmergencyFiles(true);
  };

  const handleDownloadFile = async (file: EmergencyAccessibleFile) => {
    if (!address) {
      setMessage({ type: 'error', text: 'Wallet not connected' });
      return;
    }

    setDownloadingFiles((prev) => new Set(prev).add(file.id));

    try {
      // todo: handle donwnload
    } catch (error) {
      console.error('Failed to download file:', error);
      setMessage({ type: 'error', text: `Failed to download ${file.file_name}` });
    } finally {
      setDownloadingFiles((prev) => {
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

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const groupFilesByOwner = (files: EmergencyAccessibleFile[]) => {
    return files.reduce(
      (groups, file) => {
        const owner = file.uploader_address;
        if (!groups[owner]) {
          groups[owner] = [];
        }
        groups[owner].push(file);
        return groups;
      },
      {} as Record<string, EmergencyAccessibleFile[]>
    );
  };

  const filesByOwner = groupFilesByOwner(emergencyFiles);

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
            <span>→</span>
            <span>Emergency Files</span>
          </div>
        )}

        {/* Header */}
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
              <Icon icon={FolderSecurityIcon} className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Emergency File Access</h1>
              <p className="text-muted-foreground">
                Files you can access as an authorized emergency responder
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {/* <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> */}
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Emergency Notice */}
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Icon icon={Alert01Icon} className="w-5 h-5 text-red-600 mt-0.5" />
            <div className="text-sm text-red-800 dark:text-red-200">
              <p className="font-medium mb-1">Emergency Access Protocol Active</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>You are accessing files under emergency authorization</li>
                <li>All access is logged and audited on the blockchain</li>
                <li>Only files specifically marked for emergency access are visible</li>
                <li>Use this access responsibly and only for legitimate emergencies</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`rounded-lg border p-4 ${
              message.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200'
                : message.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
                  : 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {message.type === 'success' ? (
                <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
              ) : message.type === 'error' ? (
                <Icon icon={Cancel01Icon} className="w-4 h-4" />
              ) : (
                <Icon icon={Alert01Icon} className="w-4 h-4" />
              )}
              <span className="text-sm">{message.text}</span>
            </div>
          </div>
        )}

        {/* Emergency Files */}
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Icon icon={File01Icon} className="w-6 h-6 text-blue-500" />
              <div>
                <h3 className="text-xl font-semibold text-foreground">
                  Emergency Accessible Files ({emergencyFiles.length})
                </h3>
                <p className="text-sm text-muted-foreground">
                  Files you can access during emergency situations
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" />
              <p className="text-muted-foreground">Loading emergency files...</p>
            </div>
          ) : Object.keys(filesByOwner).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Icon icon={FolderSecurityIcon} className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No emergency files available</p>
              <p className="text-sm">You may not be authorized as an emergency responder</p>
              <button
                onClick={handleRefresh}
                className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Try refreshing
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(filesByOwner).map(([ownerAddress, files]) => (
                <div key={ownerAddress} className="border border-border rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                      <Icon icon={User02Icon} className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Files from {formatAddress(ownerAddress)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {files.length} emergency accessible file{files.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                            <Icon icon={File01Icon} className="w-4 h-4 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{file.file_name}</p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{formatFileSize(file.file_size)}</span>
                              <span className="flex items-center gap-1">
                                <Icon icon={Clock01Icon} className="w-3 h-3" />
                                Emergency access since {formatDate(file.marked_at)}
                              </span>
                              {file.contract_file_id && (
                                <span className="text-xs bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded">
                                  Contract ID: {file.contract_file_id}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDownloadFile(file)}
                            disabled={downloadingFiles.has(file.id)}
                            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {downloadingFiles.has(file.id) ? (
                              <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                            ) : (
                              <Icon icon={Download01Icon} className="w-4 h-4" />
                            )}
                            <span className="text-sm">Download</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-muted/30 rounded-lg p-4">
          <h4 className="font-medium text-foreground mb-2">Emergency Access Guidelines:</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
            <li>Only access files during legitimate emergency situations</li>
            <li>All downloads and access are logged on the blockchain</li>
            <li>Respect the privacy and trust placed in you as an emergency responder</li>
            <li>Contact the file owner when possible before accessing their files</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

