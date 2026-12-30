import React, { useState } from 'react';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Cancel01Icon, UserAdd02Icon, CheckmarkCircle02Icon, Loading03Icon } from '@hugeicons/core-free-icons';

interface AddTrustedContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (address: string, nickname: string) => Promise<void>;
  isPending: boolean;
}

export const AddTrustedContactModal: React.FC<AddTrustedContactModalProps> = ({ 
  isOpen, 
  onClose, 
  onAdd,
  isPending 
}) => {
  const [nickname, setNickname] = useState('');
  const [address, setAddress] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');

    if (!nickname.trim()) {
      setError('Please enter a nickname');
      return;
    }

    if (!address.trim()) {
      setError('Please enter a wallet address');
      return;
    }

    if (!address.startsWith('0x') || address.length !== 42) {
      setError('Please enter a valid wallet address');
      return;
    }

    if (!agreed) {
      setError('Please confirm that you trust this person');
      return;
    }

    try {
      await onAdd(address, nickname);
      // Reset form
      setNickname('');
      setAddress('');
      setAgreed(false);
      onClose();
    } catch (err) {
      setError('Failed to add trusted contact');
    }
  };

  const handleClose = () => {
    setNickname('');
    setAddress('');
    setAgreed(false);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
      <div className="bg-card rounded-2xl shadow-2xl max-w-lg w-full p-6 relative animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Icon icon={UserAdd02Icon} className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">
              Add Trusted Contact
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
            disabled={isPending}
          >
            <Icon icon={Cancel01Icon} className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <div className="space-y-4">
          {/* Nickname */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Nickname
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g., Dr. Baskey Koer"
              className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isPending}
            />
          </div>

          {/* Wallet Address */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Wallet Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value.trim())}
              placeholder="e.g., 0xA21...F45"
              className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isPending}
            />
          </div>

          {/* Checkbox */}
          <div className="flex items-start gap-3 pt-2">
            <input
              type="checkbox"
              id="trust-checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-border text-blue-600 focus:ring-2 focus:ring-blue-500"
              disabled={isPending}
            />
            <label htmlFor="trust-checkbox" className="text-sm text-muted-foreground cursor-pointer">
              I trust this person and authorize them for emergency access to my marked files.
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-3 border border-border rounded-lg text-foreground hover:bg-muted/50 transition-colors font-medium"
            disabled={isPending}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isPending ? (
              <>
                <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
                Save Contact
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
