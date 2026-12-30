import React, { useRef, useEffect } from 'react';
import {
  Download01Icon,
  Delete02Icon,
  Share08Icon,
  PencilEdit02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

interface FileActionsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  file: any;
  onDownload: () => void;
  onDelete: () => void;
  onShare: () => void;
  onRename: () => void;
  position: {
    top: number;
    left: number;
  };
}

export const FileActionsDropdown: React.FC<FileActionsDropdownProps> = ({
  isOpen,
  onClose,
  onDownload,
  onDelete,
  onShare,
  onRename,
  position,
  file,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };

  // Calculate safe positioning to avoid screen edges
  const safePosition = {
    top: Math.max(10, Math.min(position.top + 28, window.innerHeight - 210)), // Below the trigger, within the screen
    left: Math.max(10, Math.min(position.left, window.innerWidth - 210)), // Keep within screen bounds
  };

  return (
    <div
      ref={dropdownRef}
      className="fixed z-50 bg-popover rounded-xl shadow-lg w-[200px] border border-border text-popover-foreground py-2"
      style={{
        top: safePosition.top,
        left: safePosition.left,
      }}
    >
      {/* Download */}
      <button
        onClick={() => handleAction(onDownload)}
        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-accent/50 transition-colors text-left"
      >
        <Icon icon={Download01Icon} className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">Download</span>
      </button>

      {/* Rename - Only show for owned files */}
      {file?.access_type === 'owner' && (
        <button
          onClick={() => handleAction(onRename)}
          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-accent/50 transition-colors text-left"
        >
          <Icon icon={PencilEdit02Icon} className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Rename</span>
        </button>
      )}

      {/* Share - Only the owner can share */}
      {file?.access_type === 'owner' && (
        <button
          onClick={() => handleAction(onShare)}
          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-accent/50 transition-colors text-left"
        >
          <Icon icon={Share08Icon} className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Share</span>
        </button>
      )}

      {/* Delete - Only show for owned files */}
      {file?.access_type === 'owner' && (
        <button
          onClick={() => handleAction(onDelete)}
          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-destructive/10 transition-colors text-left text-destructive"
        >
          <Icon icon={Delete02Icon} className="w-4 h-4" />
          <span className="text-sm font-medium">Delete</span>
        </button>
      )}
    </div>
  );
};
