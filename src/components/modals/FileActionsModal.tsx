import React from 'react';
import {
  Download01Icon,
  Delete02Icon,
  Share08Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

interface FileActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: any;
  onDownload: () => void;
  onDelete: () => void;
  onShare: () => void;
}

export const FileActionsModal: React.FC<FileActionsModalProps> = ({
  isOpen,
  onClose,
  onDownload,
  onDelete,
  onShare,
}) => {
  if (!isOpen) return null;

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-[#1a1a1a] rounded-2xl shadow-xl w-full max-w-[240px] border border-border/20 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-2">
          {/* Download */}
          <button
            onClick={() => handleAction(onDownload)}
            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-accent/50 rounded-lg transition-colors text-left"
          >
            <Icon icon={Download01Icon} className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Download</span>
          </button>

          {/* Share */}
          <button
            onClick={() => handleAction(onShare)}
            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-accent/50 rounded-lg transition-colors text-left"
          >
            <Icon icon={Share08Icon} className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Share</span>
          </button>

          {/* Delete */}
          <button
            onClick={() => handleAction(onDelete)}
            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-destructive/10 rounded-lg transition-colors text-left text-destructive"
          >
            <Icon icon={Delete02Icon} className="w-4 h-4" />
            <span className="text-sm font-medium">Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};
