import React, { useState } from 'react';
import { Share08Icon, Cancel01Icon, Tick02Icon, User02Icon, AlertCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemType: 'file' | 'folder';
  itemName: string;
  onShareWithAddress: (address: string, permission?: 'read' | 'write' | 'admin') => Promise<void>;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  itemType,
  itemName,
  onShareWithAddress,
}) => {
  const [walletAddress, setWalletAddress] = useState('');
  const [permission, setPermission] = useState<'read' | 'write' | 'admin'>('read');
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleShare = async () => {
    if (!walletAddress.trim()) {
      setError('Wallet address is required');
      return;
    }

    // Basic wallet address validation (Ethereum format)
    if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress.trim())) {
      setError('Please enter a valid wallet address (0x...)');
      return;
    }

    setIsSharing(true);
    setError(null);

    try {
      await onShareWithAddress(walletAddress.trim(), itemType === 'folder' ? permission : undefined);
      setSuccess(true);
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to share');
    } finally {
      setIsSharing(false);
    }
  };

  const handleClose = () => {
    setWalletAddress('');
    setPermission('read');
    setError(null);
    setSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={handleClose}>
      <div
        className="bg-popover rounded-xl shadow-xl max-w-150 w-full border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <Icon icon={Share08Icon} className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">
              Share {itemType === 'file' ? 'File' : 'Folder'}
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-accent rounded-md transition-colors"
          >
            <Icon icon={Cancel01Icon} className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Item Info */}
          <div className="bg-accent/30 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="capitalize">{itemType}:</span>
              <span className="font-medium text-foreground">{itemName}</span>
            </div>
          </div>

          {success ? (
            <div className="bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 px-4 py-3 rounded-lg flex items-center gap-2">
              <Icon icon={Tick02Icon} className="w-4 h-4" />
              <span className="text-sm">
                {itemType === 'file' ? 'File' : 'Folder'} shared successfully!
              </span>
            </div>
          ) : (
            <>
              {/* Wallet Address Input */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Wallet Address
                </label>
                <div className="relative">
                  <Icon icon={User02Icon} className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    placeholder="0x..."
                    disabled={isSharing}
                    className="w-full pl-10 pr-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isSharing) {
                        handleShare();
                      }
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Enter the wallet address of the person you want to share with
                </p>
              </div>

              {/* Permission Selection (for folders only) */}
              {itemType === 'folder' && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Permission Level
                  </label>
                  <select
                    value={permission}
                    onChange={(e) => setPermission(e.target.value as 'read' | 'write' | 'admin')}
                    disabled={isSharing}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
                  >
                    <option value="read">Read Only - Can view files</option>
                    <option value="write">Read & Write - Can add/edit files</option>
                    <option value="admin">Admin - Full control</option>
                  </select>
                </div>
              )}

              {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
                  <Icon icon={AlertCircleIcon} className="w-4 h-4" />
                  {error}
                </div>
              )}

              {/* Share Info */}
              <div className="bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 px-4 py-3 rounded-lg text-sm">
                <div className="flex items-start gap-2">
                  <Icon icon={AlertCircleIcon} className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium mb-1">Secure Sharing</p>
                    <p>
                      {itemType === 'file' 
                        ? 'The file will be encrypted and only accessible to users with the correct wallet address.'
                        : 'The folder and its contents will be shared with the specified permissions.'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={handleClose}
                  disabled={isSharing}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleShare}
                  disabled={isSharing || !walletAddress.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                >
                  <Icon icon={Share08Icon} className="w-4 h-4" />
                  {isSharing ? 'Sharing...' : 'Share'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
