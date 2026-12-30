import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { useFileUpload, useFileManager } from '../lib/hooks';
import { useFolderManager } from '../lib/hooks/useFolderManager';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import {
  FileEmpty02Icon,
  Files01Icon,
  Folder01Icon,
  Image02Icon,
  Video01Icon,
  Loading03Icon,
  AlertCircleIcon,
} from '@hugeicons/core-free-icons';
import { Header } from './Header';
import { CreateModal, ShareModal, FileActionsDropdown, RenameModal } from './modals';
import { ActionTile, AddButton, FileList, StatTile, ViewToggle, fileTypeLabel, useFileFilter, type FileRow, type ViewMode } from './ui/vault';
import { useFileSharingHandler } from './useFileSharingHandler';

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const VaultUI: React.FC = () => {
  const { address } = useAccount();
  const { handleShareFile } = useFileSharingHandler();
  const { uploadFile, uploadState, resetUpload } = useFileUpload();
  const { files, isLoading, refreshFiles, downloadFile, deleteFile, renameFile } = useFileManager();
  const folderManager = useFolderManager();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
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
  const [search, setSearch] = useState('');

  // Get files from vault and folders from folder manager
  const allFiles = files || [];

  // Calculate stats by file type
  const documentCount = allFiles.filter((f: any) => {
    const ext = f.file_name?.split('.').pop()?.toLowerCase();
    return ['pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext || '');
  }).length;

  const photoCount = allFiles.filter((f: any) => {
    const ext = f.file_name?.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext || '');
  }).length;

  const videoCount = allFiles.filter((f: any) => {
    const ext = f.file_name?.split('.').pop()?.toLowerCase();
    return ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'].includes(ext || '');
  }).length;

  const otherCount = allFiles.length - documentCount - photoCount - videoCount;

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

  // Handle sharing (unified)
  const handleShare = async (targetAddress: string, permission?: 'read' | 'write' | 'admin') => {
    if (!shareItem) return;
    
    if (shareItem.type === 'file') {
      const file = files.find((f: any) => f.id === shareItem.id);
      if (!file) throw new Error('File not found');

      const shared = await handleShareFile(file, targetAddress);
      if (!shared) throw new Error('The file was not shared. Check the address and approve the wallet request, then try again.');
    } else {
      await folderManager.shareFolder(shareItem.id, targetAddress, permission);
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
      left: rect.left + rect.width / 2 - 100, // Center the dropdown relative to button
    });
    setSelectedFileForActions(file);
    setShowFileActionsModal(true);
  };

  const toRow = (file: any): FileRow => ({
    id: file.id,
    name: file.file_name,
    owner: file.access_type === 'shared' ? `${file.uploader_address?.slice(0, 6)}…` : 'Me',
    date: file.created_at ? new Date(file.created_at).toLocaleDateString() : '',
    type: fileTypeLabel(file.file_name ?? ''),
    size: formatFileSize(file.file_size || 0),
    bytes: file.file_size || 0,
    time: new Date(file.created_at).getTime(),
    onMenu: (event) => handleOpenFileActions(event, file),
  });

  const { visible, controls } = useFileFilter(
    allFiles.filter((f: any) => (f.file_name ?? '').toLowerCase().includes(search.trim().toLowerCase())).map(toRow)
  );

  // Show wallet connection prompt if not connected
  if (!address) {
    return (
      <>
        <Header title="My Vault" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <Icon icon={AlertCircleIcon} className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">Connect Your Wallet</h2>
            <p className="text-muted-foreground">
              Please connect your wallet to access your vault
            </p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header title="My Vault" search={search} onSearchChange={setSearch} />

      <main className="px-4 sm:px-6 lg:px-10 2xl:px-16 pt-2 lg:pt-5 tall:lg:pt-7 pb-28 sm:pb-12">
        <div className="hidden sm:grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 2xl:gap-6 mb-8 tall:mb-10">
          <ActionTile kind="upload" label="Upload" onClick={() => setShowUploadModal(true)} />
          <ActionTile kind="create" label="Create" onClick={() => setShowCreateModal(true)} />
          <StatTile value={documentCount} label="Documents" icon={FileEmpty02Icon} />
          <StatTile value={photoCount} label="Photos" icon={Image02Icon} />
          <StatTile value={videoCount} label="Videos" icon={Video01Icon} />
          <StatTile value={otherCount} label="Other" icon={Files01Icon} />
        </div>

        {/* Filters and View Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          {controls}
          <ViewToggle value={viewMode} onChange={setViewMode} />
        </div>

        {/* Files Section */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : visible.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-card border border-border rounded-xl">
            <div className="mb-4">
              <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center">
                <Icon icon={Folder01Icon} className="w-8 h-8 text-primary" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-primary-text mb-1">{allFiles.length ? 'No files match' : 'Your vault is empty'}</h3>
            <p className="text-muted-foreground text-center max-w-md">
              {allFiles.length ? 'Try another search or file type.' : 'Upload your first file to get started.'}
            </p>
          </div>
        ) : (
          <FileList view={viewMode} rows={visible} />
        )}
      </main>

      <AddButton onUpload={() => setShowUploadModal(true)} onCreate={() => setShowCreateModal(true)} />

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md border border-border">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-foreground mb-4">Upload File</h3>
              
              <input
                id="file-input"
                type="file"
                onChange={handleFileSelect}
                className="w-full mb-4 text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90"
              />

              {selectedFile && (
                <div className="mb-4 p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-foreground mb-1">Selected: {selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Size: {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              )}

              {uploadState.isUploading && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin text-primary" />
                    <span className="text-sm text-foreground">Uploading...</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${uploadState.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadState.error && (
                <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">{uploadState.error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setSelectedFile(null);
                    resetUpload();
                  }}
                  className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors text-foreground"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploadState.isUploading}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Upload
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <CreateModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateFolder={handleCreateFolder}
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
