import React, { useState, useEffect } from 'react';
import { Cancel01Icon, PencilEdit02Icon, Loading03Icon, AlertCircleIcon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

interface RenameModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemType: 'file' | 'folder';
  currentName: string;
  onRename: (newName: string) => Promise<boolean>;
}

export const RenameModal: React.FC<RenameModalProps> = ({
  isOpen,
  onClose,
  itemType,
  currentName,
  onRename,
}) => {
  const [newName, setNewName] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setNewName(currentName);
      setError(null);
      setSuccess(false);
      setIsRenaming(false);
    }
  }, [isOpen, currentName]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedName = newName.trim();
    
    // Validation
    if (!trimmedName) {
      setError('Name cannot be empty');
      return;
    }
    
    if (trimmedName === currentName) {
      setError('New name must be different from current name');
      return;
    }

    // Basic name validation
    const invalidChars = /[<>:"/\\|?*]/;
    if (invalidChars.test(trimmedName)) {
      setError('Name contains invalid characters: < > : " / \\ | ? *');
      return;
    }

    if (trimmedName.length > 255) {
      setError('Name is too long (maximum 255 characters)');
      return;
    }

    setIsRenaming(true);
    setError(null);

    try {
      const result = await onRename(trimmedName);
      if (result) {
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 1500); // Close after showing success message
      } else {
        setError('Failed to rename. Please try again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while renaming');
    } finally {
      setIsRenaming(false);
    }
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewName(e.target.value);
    if (error) setError(null); // Clear error when user starts typing
  };

  // Handle escape key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && !isRenaming) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-popover rounded-xl shadow-xl max-w-150 w-full border border-border"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <Icon icon={PencilEdit02Icon} className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">
              Rename {itemType === 'file' ? 'File' : 'Folder'}
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={isRenaming}
            className="p-1 hover:bg-accent rounded-md transition-colors disabled:opacity-50"
          >
            <Icon icon={Cancel01Icon} className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {itemType === 'file' ? 'File' : 'Folder'} Name
            </label>
            <input
              type="text"
              value={newName}
              onChange={handleInputChange}
              disabled={isRenaming}
              placeholder={`Enter new ${itemType} name`}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              autoFocus
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg flex items-center gap-2">
              <Icon icon={AlertCircleIcon} className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 px-4 py-3 rounded-lg flex items-center gap-2">
              <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">
                {itemType === 'file' ? 'File' : 'Folder'} renamed successfully!
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isRenaming}
              className="flex-1 px-4 py-2 border border-border rounded-lg text-foreground hover:bg-accent transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isRenaming || !newName.trim() || newName.trim() === currentName}
              className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
            >
              {isRenaming ? (
                <>
                  <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                  Renaming...
                </>
              ) : (
                <>
                  <Icon icon={PencilEdit02Icon} className="w-4 h-4" />
                  Rename
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
