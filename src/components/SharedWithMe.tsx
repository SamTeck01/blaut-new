import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { useFileManager } from '../lib/hooks';
import { useFolderManager } from '../lib/hooks/useFolderManager';
import {
  FileEmpty02Icon,
  Folder02Icon,
  FolderTransferIcon,
  Loading03Icon,
  AlertCircleIcon,
  Share08Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Header } from './Header';
import { ShareModal, FileActionsDropdown, RenameModal } from './modals';
import { COLUMNS, FileList, FolderCard, SectionTitle, StatTile, ViewToggle, fileTypeLabel, type FileRow, type ViewMode } from './ui/vault';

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
  const [viewMode, setViewMode] = useState<ViewMode>('list');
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

      <main className="px-4 sm:px-6 lg:px-10 2xl:px-16 pt-2 lg:pt-5 tall:lg:pt-7 pb-28 sm:pb-12">
        <div className="hidden sm:grid grid-cols-3 gap-3 2xl:gap-6 mb-8 tall:mb-10">
          <StatTile value={totalSharedFiles} label="Shared Files" icon={FileEmpty02Icon} />
          <StatTile value={totalSharedFolders} label="Shared Folders" icon={Folder02Icon} />
          <StatTile value={totalSharedFiles + totalSharedFolders} label="Total Shared" icon={FolderTransferIcon} />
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
            <SectionTitle>Shared folders</SectionTitle>
            <div className="mt-3 grid grid-cols-2 xl:grid-cols-4 gap-x-4 2xl:gap-x-8 gap-y-3">
              {sharedFolders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  name={folder.name}
                  note={`Shared ${new Date(folder.created_at).toLocaleDateString()}`}
                  onOpen={() => handleFolderClick(folder)}
                  onMenu={() => openShareModal('folder', folder.id, folder.name)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Shared Files Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <SectionTitle>Shared files</SectionTitle>
            <ViewToggle value={viewMode} onChange={setViewMode} />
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
          ) : (
            <FileList view={viewMode} rows={sharedFiles.map(toRow)} columns={COLUMNS.shared} />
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
