import React from 'react';
import {
  Folder01Icon,
  Share08Icon,
  MoreVerticalIcon,
  FavouriteIcon,
  File01Icon,
  Download01Icon,
  Delete02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

// Utility function
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

interface FileGridViewProps {
  folders: any[];
  files: any[];
  onFolderClick: (folder: any) => void;
  onShareFolder: (id: string, name: string) => void;
  onDownloadFile: (file: any) => void;
  onDeleteFile: (file: any) => void;
  onOpenFileActions: (event: React.MouseEvent, file: any) => void;
  downloadState: { isDownloading: boolean };
}

export const FileGridView: React.FC<FileGridViewProps> = ({
  folders,
  files,
  onFolderClick,
  onShareFolder,
  onDownloadFile,
  onDeleteFile,
  onOpenFileActions,
  downloadState
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {/* Render Folders First */}
      {folders.map((folder: any) => (
        <div
          key={`folder-${folder.id}`}
          onClick={() => onFolderClick(folder)}
          className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all cursor-pointer group relative"
        >
          {/* Folder Icon */}
          <div className="bg-blue-500/10 rounded-lg h-32 mb-3 flex items-center justify-center">
            <Icon icon={Folder01Icon} className="w-12 h-12 text-blue-500" />
          </div>

          {/* Folder Info */}
          <div className="mb-3">
            <h3 className="font-medium text-foreground text-sm mb-1 truncate" title={folder.name}>
              {folder.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              Folder • {folder.access_type === 'shared' ? 'Shared' : 'Owned'}
            </p>
          </div>

          {/* Folder Actions */}
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onShareFolder(folder.id, folder.name);
              }}
              className="flex-1 bg-primary hover:bg-primary/90 text-white px-3 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1"
            >
              <Icon icon={Share08Icon} className="w-3 h-3" />
              Share
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                // Add folder actions menu here if needed
              }}
              className="p-1.5 hover:bg-accent rounded-lg transition-colors"
            >
              <Icon icon={MoreVerticalIcon} className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      ))}

      {/* Render Files */}
      {files.map((file: any) => (
        <div
          key={file.id}
          className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all cursor-pointer group relative"
        >
          {/* Favorite Icon */}
          <button className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <Icon icon={FavouriteIcon} className="w-4 h-4 text-muted-foreground hover:text-red-500 hover:fill-red-500" />
          </button>

          {/* File Preview */}
          <div className="bg-accent/30 rounded-lg h-32 mb-3 flex items-center justify-center">
            <Icon icon={File01Icon} className="w-12 h-12 text-[#0EA5E9]" />
          </div>

          {/* File Info */}
          <div className="mb-3">
            <h3
              className="font-medium text-foreground text-sm mb-1 truncate"
              title={file.file_name}
            >
              {file.file_name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {file.file_type} • {formatFileSize(file.file_size)}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDownloadFile(file);
              }}
              disabled={downloadState.isDownloading}
              className="flex-1 bg-[#0EA5E9] hover:bg-[#0284C7] text-white px-3 py-1.5 rounded-lg text-xs disabled:opacity-50 flex items-center justify-center gap-1"
            >
              <Icon icon={Download01Icon} className="w-3 h-3" />
              Download
            </button>
            {file.access_type === 'owner' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteFile(file);
                }}
                className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors"
              >
                <Icon icon={Delete02Icon} className="w-4 h-4 text-destructive" />
              </button>
            )}
            <button
              onClick={(e) => onOpenFileActions(e, file)}
              className="p-1.5 hover:bg-accent rounded-lg transition-colors"
            >
              <Icon icon={MoreVerticalIcon} className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
