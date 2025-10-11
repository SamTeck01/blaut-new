import React from 'react';
import { Folder01Icon, Clock01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useFolderManager } from '../lib/hooks/useFolderManager';

interface FrequentFoldersProps {
  onFolderClick?: (folder: any) => void;
  className?: string;
}

export const FrequentFolders: React.FC<FrequentFoldersProps> = ({ 
  onFolderClick, 
  className = "" 
}) => {
  const folderManager = useFolderManager();

  // Get recent folders (for now, just show all folders sorted by creation date)
  const recentFolders = folderManager.folders
    .filter(folder => folder.access_type === 'owner')
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5); // Show top 5 recent folders

  const handleFolderClick = (folder: any) => {
    if (onFolderClick) {
      onFolderClick(folder);
    } else {
      folderManager.navigateToFolder(folder);
    }
  };

  if (folderManager.isLoading) {
    return (
      <div className={`${className}`}>
        <div className="flex items-center gap-2 mb-3">
          <Icon icon={Clock01Icon} className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-medium text-foreground">Recent Folders</h3>
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center gap-3 p-2 rounded-lg">
                <div className="w-8 h-8 bg-accent rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-3 bg-accent rounded w-20 mb-1"></div>
                  <div className="h-2 bg-accent rounded w-16"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (recentFolders.length === 0) {
    return (
      <div className={`${className}`}>
        <div className="flex items-center gap-2 mb-3">
          <Icon icon={Clock01Icon} className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-medium text-foreground">Recent Folders</h3>
        </div>
        <div className="text-center py-4">
          <Icon icon={Folder01Icon} className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">No folders created yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon icon={Clock01Icon} className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-sm font-medium text-foreground">Recent Folders</h3>
      </div>
      
      <div className="space-y-1">
        {recentFolders.map((folder) => (
          <button
            key={folder.id}
            onClick={() => handleFolderClick(folder)}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors text-left group"
          >
            <div className="bg-blue-500/10 rounded-lg p-1.5">
              <Icon icon={Folder01Icon} className="w-4 h-4 text-blue-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate group-hover:text-primary">
                {folder.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(folder.created_at).toLocaleDateString()}
              </p>
            </div>
          </button>
        ))}
      </div>

      {folderManager.folders.length > 5 && (
        <button 
          onClick={() => {
            // Navigate to root to see all folders
            folderManager.navigateToFolder(null);
          }}
          className="w-full mt-2 text-xs text-primary hover:text-primary/80 transition-colors text-center py-1"
        >
          View all folders
        </button>
      )}
    </div>
  );
};
