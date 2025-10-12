import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useNavigate } from 'react-router-dom';
import { 
  FolderSecurityIcon, 
  Add01Icon,
  Delete02Icon,
  UserMultiple02Icon,
  File01Icon,
  Download01Icon,
  Clock01Icon,
  User02Icon,
  Loading03Icon,
  Copy01Icon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  Search01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useEmergencyAccess, useGetMyEmergencyResponders } from '../lib/hooks/useEmergencyAccess';
import { getEmergencyFilesForResponder, grantEmergencyAccessToResponder } from '../utils/emergencyAccess';
import { getEncryptedKeyForUser, downloadEncryptedFile } from '../utils/file';
import { decryptSharedKey, decryptFileWithKey } from '../lib/crypto';
import { EmergencyFileManager } from './EmergencyFileManager';
import { supabase } from '../lib/supabase';
import { Header } from '../components/Header';
import EmergencyAccessIllustration from '../assets/img/EmergencyAccessIllustration.svg';
import { AddTrustedContactModal } from './modals/AddTrustedContactModal';
import { useFileManager } from '@/lib/hooks';
import { useSignMessage } from 'wagmi';

interface EmergencyResponder {
  address: string;
  addedAt: string;
  nickname: string;
}

interface EmergencyAccessibleFile {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  file_type: string;
  file_hash: string;
  created_at: string;
  uploader_address: string;
  contract_file_id: number;
  is_emergency_accessible: boolean;
  marked_at: string;
}

type TabType = 'contacts' | 'files' | 'shared';

export const NewEmergencyAccess: React.FC = () => {
  const { address } = useAccount();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('contacts');
  const [responders, setResponders] = useState<EmergencyResponder[]>([]);
  const [sharedFiles, setSharedFiles] = useState<EmergencyAccessibleFile[]>([]);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [loadingShared, setLoadingShared] = useState(false);
  const [downloadingFiles, setDownloadingFiles] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [grantingAccess, setGrantingAccess] = useState<Set<string>>(new Set());
  const { downloadFile } = useFileManager();
  const { signMessageAsync } = useSignMessage();

  const { addEmergencyResponder, removeEmergencyResponder, isPending } = useEmergencyAccess();
  const { data: contractResponders, isLoading: loadingResponders, refetch } = useGetMyEmergencyResponders(address);

  // Load responders from contract
  useEffect(() => {
    if (contractResponders && Array.isArray(contractResponders)) {
      const formattedResponders = contractResponders.map((addr: string) => {
        const existingResponder = responders.find(r => r.address === addr);
        return {
          address: addr,
          addedAt: existingResponder?.addedAt || new Date().toISOString().split('T')[0],
          nickname: existingResponder?.nickname || `Responder ${addr.slice(-4)}`
        };
      });
      setResponders(formattedResponders);
    } else {
      setResponders([]);
    }
  }, [contractResponders]);

  // Load shared files when switching to shared tab
  useEffect(() => {
    if (activeTab === 'shared' && address) {
      loadSharedFiles();
    }
  }, [activeTab, address]);

  const loadSharedFiles = async () => {
    if (!address) return;
    
    setLoadingShared(true);
    try {
      const files = await getEmergencyFilesForResponder(address);
      console.log("files.....", files)
      
      // Check if responder has file_access entries for these files
      if (files.length > 0) {
        console.log("🔍 Checking file access for responder...");
        for (const file of files.slice(0, 3)) { // Check first 3 files
          try {
            const { data, error } = await supabase
              .from('file_access')
              .select('encrypted_key')
              .eq('file_id', file.id)
              .eq('wallet_address', address.toLowerCase())
              .single();
            
            if (error || !data) {
              console.warn(`⚠️ No file_access entry for file ${file.file_name} - responder may not be able to download`);
            } else {
              console.log(`✅ File access found for ${file.file_name}`);
            }
          } catch (checkError) {
            console.warn(`❌ Error checking access for ${file.file_name}:`, checkError);
          }
        }
      }
      
      setSharedFiles(files);
    } catch (error) {
      console.error('Failed to load shared files:', error);
      setMessage({ type: 'error', text: 'Failed to load shared files' });
    } finally {
      setLoadingShared(false);
    }
  };

  const handleAddResponder = async (responderAddress: string, nickname: string) => {
    console.log("nickname", nickname)
    if (responders.some(r => r.address.toLowerCase() === responderAddress.toLowerCase())) {
      throw new Error('This responder has already been added');
    }

    // Step 1: Add responder to blockchain
    await addEmergencyResponder(responderAddress);
    
    // Step 2: Create file_access entries for all emergency accessible files
    if (address) {
      try {
        await grantEmergencyAccessToResponder(address, responderAddress, signMessageAsync);
        console.log('✅ Emergency file access granted to responder');
      } catch (error) {
        console.error('❌ Failed to grant emergency file access:', error);
        // Don't fail the whole operation, but show a warning
        setMessage({ 
          type: 'error', 
          text: 'Responder added to blockchain but file access setup failed. They may not be able to download files yet.' 
        });
        return;
      }
    }
    
    setMessage({ type: 'success', text: 'Emergency responder added and file access granted!' });
    setTimeout(() => refetch(), 3000);
  };

  const handleRemoveResponder = async (responderAddress: string) => {
    if (!confirm('Are you sure you want to remove this emergency responder?')) return;

    try {
      await removeEmergencyResponder(responderAddress);
      setMessage({ type: 'success', text: 'Emergency responder removed successfully!' });
      setTimeout(() => refetch(), 2000);
    } catch (error) {
      console.error('Failed to remove emergency responder:', error);
      setMessage({ type: 'error', text: 'Failed to remove emergency responder' });
    }
  };

  const handleGrantAccess = async (responderAddress: string) => {
    if (!address) return;

    setGrantingAccess(prev => new Set(prev).add(responderAddress));

    try {
      await grantEmergencyAccessToResponder(address, responderAddress, signMessageAsync);
      setMessage({ type: 'success', text: 'Emergency file access granted successfully!' });
    } catch (error) {
      console.error('Failed to grant emergency access:', error);
      setMessage({ type: 'error', text: 'Failed to grant emergency file access' });
    } finally {
      setGrantingAccess(prev => {
        const newSet = new Set(prev);
        newSet.delete(responderAddress);
        return newSet;
      });
    }
  };

  const handleDownloadFile = async (file: EmergencyAccessibleFile) => {
    console.log("🔍 DEBUG: Starting emergency file download", file);
    if (!address) {
      setMessage({ type: 'error', text: 'Wallet not connected' });
      return;
    }

    setDownloadingFiles((prev) => new Set(prev).add(file.id));

    try {
      // First, verify that the current user has access to this emergency file
      console.log("🔍 DEBUG: Checking access for user:", address, "file:", file.id);
      
      const encryptedKey = await getEncryptedKeyForUser(file.id, address);
      if (!encryptedKey) {
        throw new Error('You do not have access to this emergency file. Emergency access may not have been granted yet.');
      }
      
      console.log("🔍 DEBUG: Found encrypted key, length:", encryptedKey.length);
      console.log("🔍 DEBUG: Encrypted key preview:", encryptedKey.substring(0, 100) + '...');
      
      // Try to decrypt the key using the new shared decryption method
      console.log("🔍 DEBUG: Attempting to decrypt file key");
      const fileKey = await decryptSharedKey(encryptedKey, address, signMessageAsync);
      console.log("🔍 DEBUG: Successfully decrypted file key");
      
      // Download the encrypted file
      console.log("🔍 DEBUG: Downloading encrypted file from:", file.file_path);
      const encryptedContent = await downloadEncryptedFile(file.file_path);
      console.log("🔍 DEBUG: Downloaded encrypted content, size:", encryptedContent.length);
      
      // Decrypt the file content
      console.log("🔍 DEBUG: Decrypting file content");
      const decryptedBlob = decryptFileWithKey(encryptedContent, fileKey, {
        id: file.id,
        name: file.file_name,
        type: file.file_type,
        size: file.file_size,
        hash: file.file_hash
      });
      
      // Trigger download
      console.log("🔍 DEBUG: Creating download link");
      const url = URL.createObjectURL(decryptedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      console.log('✅ Downloaded emergency file:', file.file_name);
      setMessage({ type: 'success', text: `Downloaded ${file.file_name}` });
    } catch (error) {
      console.error('❌ Failed to download emergency file:', error);
      setMessage({ 
        type: 'error', 
        text: `Failed to download ${file.file_name}. ${error instanceof Error ? error.message : 'Unknown error'}` 
      });
    } finally {
      setDownloadingFiles((prev) => {
        const newSet = new Set(prev);
        newSet.delete(file.id);
        return newSet;
      });
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage({ type: 'success', text: 'Address copied to clipboard!' });
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      setMessage({ type: 'error', text: 'Failed to copy address' });
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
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

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const filteredResponders = responders.filter(r => 
    r.nickname.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filesByOwner = groupFilesByOwner(sharedFiles);

  return (
    <>
      <Header title="Emergency Access" showSearch={true} />
 
      <main className="flex-1 overflow-y-auto p-8 md:px-14 bg-background">
        
        {/* Hero Section */}
        <div className="bg-card rounded-xl">
          <div className="max-w-7xl mx-auto relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className='ps-[40px] py-[40px]'>
                <h1 className="text-[24px] font-medium text-primary-text mb-4">
                  Be prepared for life's what-ifs.
                </h1>
                <p className="text-foreground text-[14px] mb-6 max-w-[400px]">
                  Blault ensures your vital files are always reachable. Add trusted responders who can securely access them when it matters most — no password needed.
                </p>
                <button 
                  onClick={() => navigate('/emergency/learn')}
                  className="text-primary hover:text-primary/90 font-medium flex items-center gap-2 cursor-pointer"
                >
                  See How It Works
                  <span>→</span>
                </button>
              </div>
              <div className=" absolute bottom-0 z-20 right-0 md:flex hidden">
                {/* Illustration placeholder */}
                <img src={EmergencyAccessIllustration} alt="Emergency Access Illustration" className='h-48'/>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Tabs and Action Bar */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-3">

              <button
                onClick={() => setActiveTab('contacts')}
                className={`flex items-center gap-2 px-3 rounded-md py-3 text-sm font-medium transition-colors ring-1 ring-border cursor-pointer ${
                  activeTab === 'contacts'
                    ? 'text-primary  bg-primary/10'
                    : 'text-muted-foreground hover:text-primary/80'
                }`}
              >
                <Icon icon={UserMultiple02Icon} className="w-3 h-3" />
                Trusted Contacts
              </button>
              <button
                onClick={() => setActiveTab('files')}
                className={`flex items-center gap-2 px-3 rounded-md py-3 text-sm font-medium transition-colors ring-1 ring-border  cursor-pointer ${
                  activeTab === 'files'
                    ? '!text-primary  bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon icon={File01Icon} className="w-4 h-4" />
                Emergency Files
              </button>
              <button
                onClick={() => setActiveTab('shared')}
                className={`flex items-center gap-2 px-3 rounded-md py-3 text-sm font-medium transition-colors ring-1 ring-border  cursor-pointer ${
                  activeTab === 'shared'
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon icon={FolderSecurityIcon} className="w-4 h-4" />
                Shared with Me
              </button>
            </div>
            {activeTab === 'contacts' && (
              <button
                onClick={() => setShowAddContactModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/80 transition-colors cursor-pointer"
              >
                <Icon icon={Add01Icon} className="w-4 h-4" />
                Trusted Contact
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="bg-card rounded-lg border border-border mb-6">

            {/* Tab Content */}
            <div className="p-6">
              {/* Trusted Contacts Tab */}
              {activeTab === 'contacts' && (
                <div className="space-y-4">
                  {/* Search Input */}
                  {responders.length > 0 && (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icon icon={Search01Icon} className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <input
                        type="text"
                        placeholder="Search trusted contacts..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                  )}
                  
                  {loadingResponders ? (
                    <div className="text-center py-12">
                      <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
                      <p className="text-muted-foreground">Loading trusted contacts...</p>
                    </div>
                  ) : filteredResponders.length === 0 ? (
                    <div className="text-center py-16">
                      {responders.length === 0 ? (
                        <>
                          {/* Empty State Illustration */}
                          <div className="w-48 h-48 mx-auto mb-6 bg-primary/10 rounded-2xl flex items-center justify-center">
                            <div className="relative">
                              <Icon icon={UserMultiple02Icon} className="w-24 h-24 text-primary" />
                              <div className="absolute -top-2 -right-2 w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                                <Icon icon={CheckmarkCircle02Icon} className="w-6 h-6 text-white" />
                              </div>
                            </div>
                          </div>
                          <p className="text-foreground font-medium mb-2">
                            Add someone you trust to
                          </p>
                          <p className="text-muted-foreground">
                            manage emergency access.
                          </p>
                        </>
                      ) : (
                        <>
                          {/* No Search Results */}
                          <Icon icon={Search01Icon} className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                          <p className="text-foreground font-medium mb-2">No contacts found</p>
                          <p className="text-muted-foreground">
                            Try adjusting your search terms
                          </p>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredResponders.map((responder) => (
                        <div key={responder.address} className="flex items-end justify-between p-6 border rounded-lg hover:bg-muted/30 transition-colors w-fit shadow-sm">
                          <div className="flex flex-col gap-3 flex-1">
                            <div className='flexCenter flex-row gap-2'>
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <Icon icon={User02Icon} className="w-5 h-5 text-primary" />
                              </div>
                              <p className="font-medium text-foreground">
                                {responder.nickname}
                              </p>
                            </div>

                            <div className='flex justify-start flex-col' >
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>{formatAddress(responder.address)}</span>
                                <button
                                  onClick={() => copyToClipboard(responder.address)}
                                  className="hover:text-foreground transition-colors"
                                  title="Copy address"
                                >
                                  <Icon icon={Copy01Icon} className="w-3 h-3" />
                                </button>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Added on {responder.addedAt}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleGrantAccess(responder.address)}
                              disabled={grantingAccess.has(responder.address)}
                              className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                              title="Grant emergency file access"
                            >
                              {grantingAccess.has(responder.address) ? (
                                <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                              ) : (
                                <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => handleRemoveResponder(responder.address)}
                              disabled={isPending}
                              className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                              title="Remove contact"
                            >
                              <Icon icon={Delete02Icon} className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Emergency Files Tab */}
              {activeTab === 'files' && (
                <EmergencyFileManager />
              )}

              {/* Shared with Me Tab */}
              {activeTab === 'shared' && (
                <div className="space-y-4">
                  {loadingShared ? (
                    <div className="text-center py-12">
                      <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
                      <p className="text-muted-foreground">Loading shared files...</p>
                    </div>
                  ) : Object.keys(filesByOwner).length === 0 ? (
                    <div className="text-center py-16">
                      <Icon icon={FolderSecurityIcon} className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <p className="text-foreground font-medium mb-2">No emergency files shared with you</p>
                      <p className="text-sm text-muted-foreground">
                        Files shared with you as an emergency responder will appear here
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {Object.entries(filesByOwner).map(([ownerAddress, files]) => (
                        <div key={ownerAddress} className="border border-border rounded-lg p-4">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                              <Icon icon={User02Icon} className="w-4 h-4 text-primary" />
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
                                    </div>
                                  </div>
                                </div>

                                <button
                                  onClick={() => handleDownloadFile(file)}
                                  disabled={downloadingFiles.has(file.id)}
                                  className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                  {downloadingFiles.has(file.id) ? (
                                    <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Icon icon={Download01Icon} className="w-4 h-4" />
                                  )}
                                  <span className="text-sm">Download</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Message Toast */}
          {message && (
            <div className="fixed bottom-6 right-6 z-50">
              <div
                className={`rounded-lg border p-4 shadow-lg ${
                  message.type === 'success'
                    ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200'
                    : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {message.type === 'success' ? (
                    <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
                  ) : (
                    <Icon icon={Cancel01Icon} className="w-4 h-4" />
                  )}
                  <span className="text-sm">{message.text}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <AddTrustedContactModal
        isOpen={showAddContactModal}
        onClose={() => setShowAddContactModal(false)}
        onAdd={handleAddResponder}
        isPending={isPending}
      />
    </>
  );
};
