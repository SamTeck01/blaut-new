import React, { useState, useRef } from 'react';
import { useAccount } from 'wagmi';
import { useFileUpload, useFileManager } from '../lib/hooks';
import { useFolderManager } from '../lib/hooks/useFolderManager';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { 
  Upload01Icon,
  File01Icon,
  Folder01Icon,
  GridIcon,
  ListViewIcon,
  Image02Icon,
  Video01Icon,
  Loading03Icon,
  AlertCircleIcon,
  MoreVerticalIcon,
  Add01Icon
} from '@hugeicons/core-free-icons';
import { Header } from './Header';
import { CreateModal, ShareModal, FileActionsDropdown, RenameModal } from './modals';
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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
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
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size'>('name');
  const [filterType, setFilterType] = useState<'all' | 'documents' | 'photos' | 'videos' | 'other'>('all');
  // Refs for button positioning
  const uploadButtonRef = useRef<HTMLButtonElement>(null);
  const createButtonRef = useRef<HTMLButtonElement>(null);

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

  // Filter files based on type
  const filteredFiles = allFiles.filter((f: any) => {
    if (!(f.file_name ?? '').toLowerCase().includes(search.trim().toLowerCase())) return false;
    if (filterType === 'all') return true;
    const ext = f.file_name?.split('.').pop()?.toLowerCase();
    
    if (filterType === 'documents') {
      return ['pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext || '');
    }
    if (filterType === 'photos') {
      return ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext || '');
    }
    if (filterType === 'videos') {
      return ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'].includes(ext || '');
    }
    if (filterType === 'other') {
      return !['pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'].includes(ext || '');
    }
    return true;
  });

  // Sort files
  const sortedFiles = [...filteredFiles].sort((a: any, b: any) => {
    if (sortBy === 'name') {
      return a.file_name.localeCompare(b.file_name);
    }
    if (sortBy === 'date') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    if (sortBy === 'size') {
      return (b.file_size || 0) - (a.file_size || 0);
    }
    return 0;
  });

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

  // Get file icon based on extension
  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext || '')) {
      return <Icon icon={Image02Icon} className="w-5 h-5 shrink-0 text-primary" />;
    }
    if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'].includes(ext || '')) {
      return <Icon icon={Video01Icon} className="w-5 h-5 shrink-0 text-purple-500" />;
    }
    if (['pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext || '')) {
      return <Icon icon={File01Icon} className="w-5 h-5 shrink-0 text-orange-500" />;
    }
    return <Icon icon={File01Icon} className="w-5 h-5 text-muted-foreground" />;
  };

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

      <main className="px-4 py-6 sm:px-6 lg:px-10">
        {/* Action Buttons & Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-8">
          {/* Upload Button */}
          <button
            ref={uploadButtonRef}
            onClick={() => setShowUploadModal(true)}
            className="flex items-center justify-center gap-2 min-w-0 px-4 min-h-16 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors cursor-pointer font-medium shadow-sm"
          >
            <Icon icon={Upload01Icon} className="w-5 h-5 shrink-0" />
            <span className='text-sm font-medium'>Upload File</span> 
          </button>

          {/* Create Button */}
          <button
            ref={createButtonRef}
            onClick={() => setShowCreateModal(true)}
            className="flex items-center justify-center gap-2 min-w-0 px-4 min-h-16 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors font-medium cursor-pointer"
          >
            <Icon icon={Add01Icon} className="w-5 h-5 shrink-0" />
            <span className='text-sm font-medium'>Create folder</span> 
          </button>

          {/* Documents Stat */}
          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{documentCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Documents</p>
            </div>
            <Icon icon={File01Icon} className="w-6 h-6 text-muted-foreground" />
          </div>

          {/* Photos Stat */}
          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{photoCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Photos</p>
            </div>
            <Icon icon={Image02Icon} className="w-6 h-6 text-muted-foreground" />
          </div>

          {/* Videos Stat */}
          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{videoCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Videos</p>
            </div>
            <Icon icon={Video01Icon} className="w-6 h-6 text-muted-foreground" />
          </div>

          {/* Other Stat */}
          <div className="flex items-center gap-2 px-4 py-3 justify-between rounded-xl border border-border bg-card">
            <div>
              <p className="text-2xl font-semibold text-primary-text">{otherCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Other</p>
            </div>
            <Icon icon={File01Icon} className="w-6 h-6 text-muted-foreground" />
          </div>
        </div>

        {/* Filters and View Controls */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <select
              aria-label="Sort files"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-h-11 px-3 bg-card border border-border rounded-lg text-sm text-foreground"
            >
              <option value="name">Name</option>
              <option value="date">Newest</option>
              <option value="size">Largest</option>
            </select>
            <select
              aria-label="Filter by type"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as typeof filterType)}
              className="min-h-11 px-3 bg-card border border-border rounded-lg text-sm text-foreground"
            >
              <option value="all">All types</option>
              <option value="documents">Documents</option>
              <option value="photos">Photos</option>
              <option value="videos">Videos</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg p-1">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon icon={ListViewIcon} className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon icon={GridIcon} className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Files Section */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : sortedFiles.length === 0 ? (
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
          /* Files List/Grid */
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {viewMode === 'list' ? (
              /* List View */
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/30 border-b border-border">
                    <tr>
                      <th className="text-left px-4 sm:px-6 py-3 text-sm font-medium text-muted-foreground">Name</th>
                      <th className="hidden lg:table-cell text-left px-4 sm:px-6 py-3 text-sm font-medium text-muted-foreground">Owner</th>
                      <th className="hidden sm:table-cell text-left px-4 sm:px-6 py-3 text-sm font-medium text-muted-foreground">Added</th>
                      <th className="hidden lg:table-cell text-left px-4 sm:px-6 py-3 text-sm font-medium text-muted-foreground">Location</th>
                      <th className="text-left px-4 sm:px-6 py-3 text-sm font-medium text-muted-foreground">Size</th>
                      <th className="text-left px-4 sm:px-6 py-3 text-sm font-medium text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {sortedFiles.map((file: any, index: number) => (
                      <tr key={index} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 sm:px-6 py-4">
                          <div className="flex items-center gap-3">
                            {getFileIcon(file.file_name)}
                            <span className="text-sm font-medium text-foreground break-all min-w-32">{file.file_name}</span>
                          </div>
                        </td>
                        <td className="hidden lg:table-cell px-4 sm:px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                              <span className="text-xs font-semibold text-white">
                                {(file.access_type === 'shared' ? file.uploader_address : address)?.slice(2, 4).toUpperCase()}
                              </span>
                            </div>
                            <span className="text-sm text-foreground">{file.access_type === 'shared' ? `${file.uploader_address?.slice(0, 6)}…` : 'Me'}</span>
                          </div>
                        </td>
                        <td className="hidden sm:table-cell px-4 sm:px-6 py-4">
                          <span className="text-sm text-muted-foreground">
                            {file.created_at ? new Date(file.created_at).toLocaleDateString() : 'N/A'}
                          </span>
                        </td>
                        <td className="hidden lg:table-cell px-4 sm:px-6 py-4">
                          <span className="text-sm text-muted-foreground">My Vault</span>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span className="text-sm text-muted-foreground whitespace-nowrap">
                            {file.file_size ? formatFileSize(file.file_size) : 'N/A'}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <button
                            onClick={(e) => handleOpenFileActions(e, file)}
                            aria-label={`Actions for ${file.file_name}`}
                            className="w-11 h-11 flexCenter hover:bg-accent rounded-lg transition-colors"
                          >
                            <Icon icon={MoreVerticalIcon} className="w-5 h-5 text-muted-foreground" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Grid View */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-6">
                {sortedFiles.map((file: any, index: number) => (
                  <div
                    key={index}
                    className="bg-card border border-border rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        {getFileIcon(file.file_name)}
                      </div>
                      <button
                        onClick={(e) => handleOpenFileActions(e, file)}
                        className="lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 lg:focus-visible:opacity-100 p-1 hover:bg-accent rounded transition-all"
                      >
                        <Icon icon={MoreVerticalIcon} className="w-5 h-5 text-muted-foreground" />
                      </button>
                    </div>
                    <h4 className="text-sm font-medium text-foreground mb-1 truncate">{file.file_name}</h4>
                    <p className="text-xs text-muted-foreground">
                      {file.file_size ? formatFileSize(file.file_size) : 'N/A'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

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
