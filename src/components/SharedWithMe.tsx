import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { useFileManager } from '../lib/hooks';
import { useFolderManager } from '../lib/hooks/useFolderManager';
import { 
  File01Icon,
  Folder01Icon,
  GridIcon,
  ListViewIcon,
  Download01Icon,
  Loading03Icon,
  AlertCircleIcon,
  MoreVerticalIcon,
  Share08Icon,
  UserMultiple02Icon,
  ArrowDown01Icon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Header } from './Header';
import { ShareModal, FileActionsDropdown, RenameModal } from './modals';

// Utility function
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const SharedWithMe: React.FC = () => {
  const { address } = useAccount();
  const { files, isLoading, error, refreshFiles, downloadFile, deleteFile, renameFile, downloadState } = useFileManager();
  const folderManager = useFolderManager();
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFileActionsModal, setShowFileActionsModal] = useState(false);
  const [selectedFileForActions, setSelectedFileForActions] = useState<any>(null);
  const [shareItem, setShareItem] = useState<{type: 'file' | 'folder', id: string, name: string} | null>(null);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameItem, setRenameItem] = useState<{type: 'file' | 'folder', id: string, name: string} | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{top: number, left: number}>({top: 0, left: 0});

  // Get files and folders from vault and folder manager
  const allFiles = files || [];
  const allFolders = folderManager.folders || [];

  // Loading state handled by individual components

  // Filter only shared files and folders
  const matchesSearch = (name?: string) => (name ?? '').toLowerCase().includes(search.trim().toLowerCase());
  const sharedFiles = allFiles.filter((file: any) => file.access_type === 'shared' && matchesSearch(file.file_name));
  const sharedFolders = allFolders.filter((folder: any) => folder.access_type === 'shared' && matchesSearch(folder.name));
  // Stats
  const totalSharedFiles = sharedFiles.length;
  const totalSharedFolders = sharedFolders.length;

  // Handle file download
  const handleDownload = async (file: any) => {
    await downloadFile(file);
  };

  // Handle file delete (only if user has permission)
  const handleDelete = async (file: any) => {
    if (window.confirm(`Are you sure you want to remove access to "${file.file_name}"?`)) {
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
      left: rect.left + rect.width / 2 - 100, // Center the dropdown relative to button
    });
    setSelectedFileForActions(file);
    setShowFileActionsModal(true);
  };

  // Open share modal
  const openShareModal = (type: 'file' | 'folder', id: string, name: string) => {
    setShareItem({ type, id, name });
    setShowShareModal(true);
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

  // Handle sharing (unified)
  const handleShare = async (targetAddress: string, permission?: 'read' | 'write' | 'admin') => {
    if (!shareItem) return;
    
    if (shareItem.type === 'file') {
      throw new Error('Only the owner of this file can share it.');
    } else {
      // Handle folder sharing logic here
      await folderManager.shareFolder(shareItem.id, targetAddress, permission || 'read');
    }
  };

  // Show wallet connection prompt if not connected
  if (!address) {
    return (
      <>
        <Header title="Shared with Me" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md text-center">
            <div className="bg-card rounded-lg shadow-lg p-8 border border-border">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Connect Your Wallet
              </h2>
              <p className="text-muted-foreground">
                Please connect your wallet to access shared files and folders.
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header title="Shared with Me" search={search} onSearchChange={setSearch} />

      <main className="px-4 py-6 sm:px-6 lg:px-10">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{totalSharedFiles}</p>
              <p className="text-xs text-muted-foreground mt-1">Shared Files</p>
            </div>
            <Icon icon={File01Icon} className="w-6 h-6 text-muted-foreground" />
          </div>

          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{totalSharedFolders}</p>
              <p className="text-xs text-muted-foreground mt-1">Shared Folders</p>
            </div>
            <Icon icon={Folder01Icon} className="w-6 h-6 text-muted-foreground" />
          </div>

          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{totalSharedFiles + totalSharedFolders}</p>
              <p className="text-xs text-muted-foreground mt-1">Total Shared</p>
            </div>
            <Icon icon={UserMultiple02Icon} className="w-6 h-6 text-muted-foreground" />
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

        {/* Shared Folders Section */}
        {sharedFolders.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Icon icon={ArrowDown01Icon} className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-base font-medium text-foreground">Shared Folders</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sharedFolders.map((folder) => (
                <div 
                  key={folder.id}
                  onClick={() => handleFolderClick(folder)}
                  className="bg-card border border-border rounded-xl p-4 hover:bg-accent/30 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <Icon icon={Folder01Icon} className="w-10 h-10 text-green-500" />
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        openShareModal('folder', folder.id, folder.name);
                      }}
                      className="lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 lg:focus-visible:opacity-100 transition-opacity"
                    >
                      <Icon icon={MoreVerticalIcon} className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                  <h3 className="font-medium text-foreground text-sm mb-1 truncate" title={folder.name}>
                    {folder.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Shared • {new Date(folder.created_at).toLocaleDateString()}
                  </p>
                  <span className="inline-block bg-green-500/10 text-green-600 text-xs px-2 py-0.5 rounded mt-2">
                    Shared with you
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Shared Files Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Icon icon={ArrowDown01Icon} className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-base font-medium text-foreground">Shared Files</h2>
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
          ) : sharedFolders.length === 0 && sharedFiles.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-xl border border-border">
              <Icon icon={Share08Icon} className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-2">{search ? 'Nothing matches your search.' : 'No shared content yet.'}</p>
              <p className="text-sm text-muted-foreground">
                Files and folders shared with you will appear here.
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sharedFiles.map((file: any) => (
                <div
                  key={file.id}
                  className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all cursor-pointer group relative"
                >
                  {/* File Preview */}
                  <div className="bg-accent/30 rounded-lg h-32 mb-3 flex items-center justify-center">
                    <Icon icon={File01Icon} className="w-12 h-12 text-primary" />
                  </div>

                  {/* File Info */}
                  <div className="mb-3">
                    <h3 className="font-medium text-foreground text-sm mb-1 truncate" title={file.file_name}>
                      {file.file_name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      {file.file_type} • {formatFileSize(file.file_size)}
                    </p>
                    <span className="inline-block bg-primary/10 text-primary text-xs px-2 py-0.5 rounded mt-1">
                      Shared with you
                    </span>
                  </div>

                  {/* Actions */}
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
              {sharedFiles.map((file: any) => (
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
                        <h4 className="font-medium text-foreground text-sm truncate">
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
                        <span className="inline-block bg-primary/10 text-primary text-xs px-2 py-0.5 rounded mt-1">
                          Shared with you
                        </span>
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
    </>
  );
};
