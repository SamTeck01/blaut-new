import React, { useState, useRef, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useFileUpload, useFileManager } from '../lib/hooks';
import { useFolderManager } from '../lib/hooks/useFolderManager';
import { useFileSharingHandler } from './useFileSharingHandler';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { 
  Upload01Icon,
  File01Icon,
  Folder01Icon,
  GridIcon,
  ListViewIcon,
  Share08Icon,
  Delete02Icon,
  Download01Icon,
  Loading03Icon,
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  MoreVerticalIcon,
  ArrowDown01Icon,
  Add01Icon
} from '@hugeicons/core-free-icons';
import { Header } from './Header';
import { CreateModal, ShareModal, FileActionsDropdown, RenameModal, WelcomeModal } from './modals';

// Utility function
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const DashboardUI: React.FC = () => {
  const { address } = useAccount();
  
  // File sharing handler
  const { handleShareFile: shareFileWithUser, sharingState, shareError, resetSharingState } = useFileSharingHandler();
  
  const { uploadFile, uploadState, resetUpload } = useFileUpload();
  const { files, isLoading, error, refreshFiles, downloadFile, deleteFile, renameFile, downloadState } = useFileManager();
  const folderManager = useFolderManager();
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFileActionsModal, setShowFileActionsModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedFileForActions, setSelectedFileForActions] = useState<any>(null);
  const [shareItem, setShareItem] = useState<{type: 'file' | 'folder', id: string, name: string} | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{top: number, left: number}>({top: 0, left: 0});
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameItem, setRenameItem] = useState<{type: 'file' | 'folder', id: string, name: string} | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [search, setSearch] = useState('');
  
  const createButtonRef = useRef<HTMLButtonElement>(null);

  // Show welcome modal on first visit after connecting wallet
  useEffect(() => {
    if (address) {
      const hasSeenWelcome = localStorage.getItem(`blault_welcome_${address}`);
      if (!hasSeenWelcome) {
        setShowWelcomeModal(true);
      }
    }
  }, [address]);

  const handleCloseWelcome = () => {
    if (address) {
      localStorage.setItem(`blault_welcome_${address}`, 'true');
    }
    setShowWelcomeModal(false);
  };

  // Get files from vault and folders from folder manager
  const allFiles = files || [];
  const matchesSearch = (name?: string) => (name ?? '').toLowerCase().includes(search.trim().toLowerCase());
  const folders = (folderManager.subfolders || []).filter((f: any) => matchesSearch(f.name));
  const currentFolderFiles = folderManager.currentFolderFiles || [];
  
  // Use current folder files if we're in a folder, otherwise use root files
  const displayFiles = (folderManager.currentFolder ? currentFolderFiles : allFiles.filter((f: any) => !f.folder_id))
    .filter((f: any) => matchesSearch(f.file_name));
  
  // Stats
  const totalFiles = files.length;
  const totalFolders = folderManager.folders.filter((f: any) => f.access_type === 'owner').length;
  const sharedFiles = files.filter((f: any) => f.access_type === 'shared').length;

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSelectedFile(file || null);
    resetUpload();
  };

  // Handle file upload
  const handleUpload = async () => {
    if (!selectedFile) return;
    
    const fileId = await uploadFile(selectedFile, folderManager.currentFolder?.id);
    if (fileId) {
      setSelectedFile(null);
      setShowUploadModal(false);
      refreshFiles();
      
      // Refresh current folder if we're in one
      if (folderManager.currentFolder) {
        folderManager.refreshCurrentFolder();
      } else {
        // Refresh root folder view
        folderManager.navigateToFolder(null);
      }
      
      // Reset file input
      const fileInput = document.getElementById('file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }
  };

  // Handle folder creation
  const handleCreateFolder = async (name: string) => {
    await folderManager.createFolder(name, folderManager.currentFolder?.id);
  };

  // Handle folder sharing
  const handleShareFolder = async (targetAddress: string, permission: 'read' | 'write' | 'admin' = 'read') => {
    if (!shareItem || shareItem.type !== 'folder') return;
    
    try {
      await folderManager.shareFolder(shareItem.id, targetAddress, permission);
      
      // Close modal on success
      setTimeout(() => {
        setShowShareModal(false);
        setShareItem(null);
      }, 2000);
    } catch (error) {
      console.error('Failed to share folder:', error);
      throw error;
    }
  };

  // Handle sharing (unified) - FIXED: Now properly handles files vs folders
  const handleShare = async (targetAddress: string, permission?: 'read' | 'write' | 'admin') => {
    if (!shareItem) return;
    
    try {
      if (shareItem.type === 'file') {
        // Get the full file object
        const file = files.find((f: any) => f.id === shareItem.id);
        
        if (!file) {
          throw new Error('File not found');
        }

        // Check if file is on blockchain
        if (!file.contract_file_id) {
          throw new Error('This file needs to be uploaded to the blockchain before sharing. Please re-upload it.');
        }

        console.log('🔄 Sharing file:', file.file_name);
        console.log('  Contract File ID:', file.contract_file_id);
        console.log('  Target:', targetAddress);
        
        // Use the proper sharing handler from the hook
        const success = await shareFileWithUser(file, targetAddress);
        
        if (success) {
          // Refresh the file list to show the new sharing status
          await refreshFiles();
          
          // Close the modal after a short delay to show success message
          setTimeout(() => {
            setShowShareModal(false);
            setShareItem(null);
            resetSharingState();
          }, 2000);
        } else {
          throw new Error('The file was not shared. See the message on the page behind this window for the reason.');
        }
        
      } else {
        // Handle folder sharing
        await handleShareFolder(targetAddress, permission);
      }
    } catch (error) {
      console.error('Share failed:', error);
      throw error; // ShareModal shows the message
    }
  };

  // Open share modal
  const openShareModal = (type: 'file' | 'folder', id: string, name: string) => {
    setShareItem({ type, id, name });
    setShowShareModal(true);
    resetSharingState(); // Reset any previous sharing state
  };

  // Open rename modal
  const openRenameModal = (type: 'file' | 'folder', id: string, name: string) => {
    setRenameItem({ type, id, name });
    setShowRenameModal(true);
  };

  // Handle rename
  const handleRename = async (newName: string): Promise<boolean> => {
    if (!renameItem) return false;
    
    try {
      if (renameItem.type === 'file') {
        const success = await renameFile(renameItem.id, newName);
        if (success) {
          refreshFiles();
          if (folderManager.currentFolder) {
            folderManager.refreshCurrentFolder();
          }
        }
        return success;
      } else {
        const success = await folderManager.renameFolder(renameItem.id, newName);
        return success;
      }
    } catch (error) {
      console.error('Rename failed:', error);
      return false;
    }
  };

  // Handle folder navigation
  const handleFolderClick = (folder: any) => {
    folderManager.navigateToFolder(folder);
  };

  // Handle back navigation
  const handleBackClick = () => {
    if (folderManager.currentFolder?.parent_folder_id) {
      // Navigate to parent folder
      const parentFolder = folderManager.folders.find(f => f.id === folderManager.currentFolder?.parent_folder_id);
      folderManager.navigateToFolder(parentFolder || null);
    } else {
      // Navigate to root
      folderManager.navigateToFolder(null);
    }
  };

  // Handle file download
  const handleDownload = async (file: any) => {
    await downloadFile(file);
  };

  // Handle file delete
  const handleDelete = async (file: any) => {
    if (window.confirm(`Are you sure you want to delete "${file.file_name}"?`)) {
      await deleteFile(file);
      refreshFiles();
    }
  };

  // Handle opening file actions dropdown
  const handleOpenFileActions = (event: React.MouseEvent, file: any) => {
    event.stopPropagation();
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    setDropdownPosition({
      top: rect.top,
      left: rect.left + rect.width / 2 - 100,
    });
    setSelectedFileForActions(file);
    setShowFileActionsModal(true);
  };

  // Show wallet connection prompt if not connected
  if (!address) {
    return (
      <>
        <Header title="Home" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md text-center">
            <div className="bg-card rounded-lg shadow-lg p-8 border border-border">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Connect Your Wallet
              </h2>
              <p className="text-muted-foreground">
                Please connect your wallet to access the encrypted file vault.
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header title="Home" search={search} onSearchChange={setSearch} />

      <main className="px-4 py-6 sm:px-6 lg:px-10">
        {/* Action Buttons & Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 mb-8">
          {/* Upload Button */}
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center justify-center gap-2 min-w-0 px-4 min-h-16 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors font-medium cursor-pointer shadow-sm"
          >
            <Icon icon={Upload01Icon} className="w-5 h-5 shrink-0" />
            <span className='text-sm font-medium text-center'>
              {folderManager.currentFolder 
                ? `Upload to "${folderManager.currentFolder.name}"` 
                : 'Upload File'
              }
            </span> 
          </button>

          {/* Create Button */}
          <button
            ref={createButtonRef}
            onClick={() => setShowCreateModal(true)}
            className="flex items-center justify-center gap-2 min-w-0 px-4 min-h-16 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors font-medium cursor-pointer"
          >
            <Icon icon={Add01Icon} className="w-5 h-5 shrink-0" />
            <span className='text-sm font-medium text-center leading-tight'>
              {folderManager.currentFolder 
                ? `Create in "${folderManager.currentFolder.name}"` 
                : 'Create Folder'
              }
            </span> 
          </button>
          
          {/* Stats Cards */}
          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{totalFiles}</p>
              <p className="text-xs text-muted-foreground mt-1">Files</p>
            </div>
            <Icon icon={File01Icon} className="w-6 h-6 text-muted-foreground" />
          </div>

          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{totalFolders}</p>
              <p className="text-xs text-muted-foreground mt-1">Folders</p>
            </div>
            <Icon icon={Folder01Icon} className="w-6 h-6 text-muted-foreground" />
          </div>

          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{sharedFiles}</p>
              <p className="text-xs text-muted-foreground mt-1">Shared</p>
            </div>
            <Icon icon={Share08Icon} className="w-6 h-6 text-muted-foreground" />
          </div>
        </div>

        {/* Error Messages */}
        {error && (
          <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg flex items-center gap-2">
            <Icon icon={AlertCircleIcon} className="w-4 h-4" />
            {error}
          </div>
        )}

        {/* Folder Manager Error */}
        {folderManager.error && (
          <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg flex items-center gap-2">
            <Icon icon={AlertCircleIcon} className="w-4 h-4" />
            Folder Error: {folderManager.error}
          </div>
        )}
        
        {/* Sharing Status */}
        {sharingState.isSharing && (
          <div className="mb-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 px-4 py-3 rounded-lg flex items-center gap-2">
            <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
            <span className="text-blue-900 dark:text-blue-100">{sharingState.progress}</span>
          </div>
        )}

        {sharingState.success && (
          <div className="mb-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
            <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
            <span className="text-green-900 dark:text-green-100">{sharingState.progress}</span>
          </div>
        )}

        {(sharingState.error || shareError) && (
          <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
            <Icon icon={AlertCircleIcon} className="w-4 h-4" />
            <span className="text-red-900 dark:text-red-100">{sharingState.error || shareError}</span>
          </div>
        )}
        
        {/* Download Status */}
        {downloadState.isDownloading && (
          <div className="mb-4 bg-primary/10 border border-primary/20 text-primary px-4 py-3 rounded-lg flex items-center gap-2">
            <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
            {downloadState.progress}
          </div>
        )}

        {downloadState.error && (
          <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg flex items-center gap-2">
            <Icon icon={AlertCircleIcon} className="w-4 h-4" />
            {downloadState.error}
          </div>
        )}

        {/* Rest of your JSX remains the same... */}
        {/* I'll continue with the file rendering sections */}

        {/* Frequent Folders Section */}
        {folderManager.folders.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Icon icon={ArrowDown01Icon} className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-base font-medium text-foreground">Recent folders</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {folderManager.folders
                .filter(folder => folder.access_type === 'owner')
                .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                .slice(0, 4)
                .map((folder) => (
                  <div 
                    key={folder.id}
                    onClick={() => handleFolderClick(folder)}
                    className="bg-card border border-border rounded-xl p-4 hover:bg-accent/30 transition-all cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Icon icon={Folder01Icon} className="w-10 h-10 text-primary" />
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          openShareModal('folder', folder.id, folder.name);
                        }}
                        className="lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 lg:focus-visible:opacity-100 transition-opacity"
                      >
                        <Icon icon={Share08Icon} className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                    <h3 className="font-medium text-foreground text-sm mb-1 truncate" title={folder.name}>
                      {folder.name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      Created {new Date(folder.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Breadcrumb Navigation */}
        {folderManager.currentFolder && (
          <section className="mb-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <button
                onClick={() => folderManager.navigateToFolder(null)}
                className="hover:text-foreground transition-colors"
              >
                Home
              </button>
              {folderManager.breadcrumb && (
                <>
                  <span>/</span>
                  <span className="text-foreground font-medium">{folderManager.breadcrumb}</span>
                </>
              )}
              <button
                onClick={handleBackClick}
                className="ml-4 px-3 py-1 text-xs bg-accent hover:bg-accent/80 rounded-md transition-colors"
              >
                ← Back
              </button>
            </div>
          </section>
        )}

        {/* Recent Files Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Icon icon={ArrowDown01Icon} className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-base font-medium text-foreground">
                {folderManager.currentFolder ? `Files in ${folderManager.currentFolder.name}` : 'Recent files and folders'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-accent' : 'hover:bg-accent/50'
                }`}
              >
                <Icon icon={ListViewIcon} className="w-4 h-4 text-foreground" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-accent' : 'hover:bg-accent/50'
                }`}
              >
                <Icon icon={GridIcon} className="w-4 h-4 text-foreground" />
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : folders.length === 0 && displayFiles.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-xl border border-border">
              <Icon icon={File01Icon} className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-2">
                {search ? 'Nothing matches your search.' : folderManager.currentFolder ? 'This folder is empty.' : 'No files or folders yet.'}
              </p>
              <p className="text-sm text-muted-foreground">
                {search ? 'Try another name.' : 'Upload a file or create a folder to get started.'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* Render Folders and Files - keeping your existing grid layout */}
              {folders.map((folder: any) => (
                <div
                  key={`folder-${folder.id}`}
                  onClick={() => handleFolderClick(folder)}
                  className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all cursor-pointer group relative"
                >
                  <div className="bg-blue-500/10 rounded-lg h-32 mb-3 flex items-center justify-center">
                    <Icon icon={Folder01Icon} className="w-12 h-12 text-primary" />
                  </div>
                  <div className="mb-3 overflow-hidden">
                    <h3 className="font-medium text-foreground text-sm mb-1 truncate" title={folder.name}>
                      {folder.name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      Folder • {folder.access_type === 'shared' ? 'Shared' : 'Owned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 lg:focus-visible:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openShareModal('folder', folder.id, folder.name);
                      }}
                      className="flex-1 bg-primary hover:bg-primary/90 text-white px-3 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1"
                    >
                      <Icon icon={Share08Icon} className="w-3 h-3" />
                      Share
                    </button>
                  </div>
                </div>
              ))}

              {displayFiles.map((file: any) => (
                <div
                  key={file.id}
                  className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all cursor-pointer group relative"
                >
                  <div className="bg-accent/30 rounded-lg h-32 mb-3 flex items-center justify-center">
                    <Icon icon={File01Icon} className="w-12 h-12 text-primary" />
                  </div>
                  <div className="mb-3 overflow-hidden">
                    <h3 className="font-medium text-foreground text-sm mb-1 truncate" title={file.file_name}>
                      {file.file_name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      {file.file_type} • {formatFileSize(file.file_size)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 lg:focus-visible:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(file);
                      }}
                      disabled={downloadState.isDownloading}
                      className="flex-1 bg-primary hover:bg-primary/90 text-white px-3 py-1.5 rounded-lg text-xs disabled:opacity-50 flex items-center justify-center gap-1"
                    >
                      <Icon icon={Download01Icon} className="w-3 h-3" />
                      Download
                    </button>
                    {file.access_type === 'owner' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(file);
                        }}
                        className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors"
                      >
                        <Icon icon={Delete02Icon} className="w-4 h-4 text-destructive" />
                      </button>
                    )}
                    <button
                      onClick={(e) => handleOpenFileActions(e, file)}
                      className="p-1.5 hover:bg-accent rounded-lg transition-colors"
                    >
                      <Icon icon={MoreVerticalIcon} className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {/* Render Folders First in List View */}
              {folders.map((folder: any) => (
                <div
                  key={`folder-${folder.id}`}
                  onClick={() => handleFolderClick(folder)}
                  className="border border-border rounded-xl p-4 hover:bg-accent/30 transition-colors bg-card cursor-pointer"
                >
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-48">
                      <div className="bg-blue-500/10 rounded-lg p-2">
                        <Icon icon={Folder01Icon} className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-foreground text-sm truncate" title={folder.name}>
                          {folder.name}
                        </h4>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          <span>Folder</span>
                          <span className="mx-2">•</span>
                          <span>
                            {new Date(folder.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {folder.access_type === 'shared' && (
                          <span className="inline-block bg-primary/10 text-primary text-xs px-2 py-0.5 rounded mt-1">
                            Shared with you
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openShareModal('folder', folder.id, folder.name);
                        }}
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-xs flex items-center gap-2"
                      >
                        <Icon icon={Share08Icon} className="w-3 h-3" />
                        Share
                      </button>
                      
                    </div>
                  </div>
                </div>
              ))}

              {/* Render Files in List View */}
              {displayFiles.map((file: any) => (
                <div
                  key={file.id}
                  className="border border-border rounded-xl p-4 hover:bg-accent/30 transition-colors bg-card"
                >
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-48">
                      <div className="bg-accent/30 rounded-lg p-2">
                        <Icon icon={File01Icon} className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-foreground text-sm truncate" title={file.file_name}>
                          {file.file_name}
                        </h4>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          <span>{formatFileSize(file.file_size)}</span>
                          <span className="mx-2">•</span>
                          <span>{file.file_type}</span>
                          <span className="mx-2">•</span>
                          <span>
                            {new Date(file.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {file.access_type === 'shared' && (
                          <span className="inline-block bg-primary/10 text-primary text-xs px-2 py-0.5 rounded mt-1">
                            Shared with you
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDownload(file)}
                        disabled={downloadState.isDownloading}
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-xs disabled:opacity-50 flex items-center gap-2"
                      >
                        {downloadState.isDownloading ? (
                          <>
                            <Icon icon={Loading03Icon} className="w-3 h-3 animate-spin" />
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Icon icon={Download01Icon} className="w-3 h-3" />
                            Download
                          </>
                        )}
                      </button>

                      {file.access_type === 'owner' && (
                        <button
                          onClick={() => handleDelete(file)}
                          className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                        >
                          <Icon icon={Delete02Icon} className="w-4 h-4 text-destructive" />
                        </button>
                      )}
                      
                      <button
                        onClick={(e) => handleOpenFileActions(e, file)}
                        className="p-2 hover:bg-accent rounded-lg transition-colors"
                      >
                        <Icon icon={MoreVerticalIcon} className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg shadow-xl max-w-md w-full border border-border">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Upload & Encrypt File</h3>
                {folderManager.currentFolder && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Uploading to: <span className="font-medium text-primary">{folderManager.currentFolder.name}</span>
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFile(null);
                  resetUpload();
                }}
                className="p-1 hover:bg-accent rounded-md transition-colors"
              >
                <Icon icon={Cancel01Icon} className="w-5 h-5 text-foreground" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Select File (Max 50MB)
                </label>
                <input
                  id="file-input"
                  type="file"
                  onChange={handleFileSelect}
                  disabled={uploadState.isUploading}
                  className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 disabled:opacity-50"
                />
                {selectedFile && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                  </p>
                )}
              </div>

              <button
                onClick={handleUpload}
                disabled={!selectedFile || uploadState.isUploading}
                className="w-full bg-primary text-primary-foreground py-3 px-4 rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
              >
                {uploadState.isUploading ? (
                  <>
                    <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Icon icon={Upload01Icon} className="w-4 h-4" />
                    Upload & Encrypt File
                  </>
                )}
              </button>

              {/* Upload Progress */}
              {uploadState.isUploading && (
                <div className="bg-primary/10 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-primary">
                      {uploadState.step}
                    </span>
                    <span className="text-sm text-primary">
                      {uploadState.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-primary/20 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadState.progress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Upload Status */}
              {uploadState.error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg flex items-center gap-2">
                  <Icon icon={AlertCircleIcon} className="w-4 h-4" />
                  {uploadState.error}
                </div>
              )}

              {uploadState.success && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 px-4 py-3 rounded-lg flex items-center gap-2">
                  <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
                  {uploadState.step}
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* Create Modal */}
      <CreateModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateFolder={handleCreateFolder}
        currentFolder={folderManager.currentFolder}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => {
          setShowShareModal(false);
          setShareItem(null);
        }}
        itemType={shareItem?.type || 'file'}
        itemName={shareItem?.name || ''}
        onShareWithAddress={handleShare}
      />

      {/* File Actions Dropdown */}
      {selectedFileForActions && (
        <FileActionsDropdown
          isOpen={showFileActionsModal}
          onClose={() => {
            setShowFileActionsModal(false);
            setSelectedFileForActions(null);
          }}
          file={selectedFileForActions}
          position={dropdownPosition}
          onDownload={() => handleDownload(selectedFileForActions)}
          onShare={() => openShareModal('file', selectedFileForActions.id, selectedFileForActions.file_name)}
          onRename={() => openRenameModal('file', selectedFileForActions.id, selectedFileForActions.file_name)}
          onDelete={() => handleDelete(selectedFileForActions)}
        />
      )}

      {/* Rename Modal */}
      <RenameModal
        isOpen={showRenameModal}
        onClose={() => {
          setShowRenameModal(false);
          setRenameItem(null);
        }}
        itemType={renameItem?.type || 'file'}
        currentName={renameItem?.name || ''}
        onRename={handleRename}
      />

      {/* Welcome Modal */}
      <WelcomeModal
        isOpen={showWelcomeModal}
        onClose={handleCloseWelcome}
      />
    </>
  );
};
