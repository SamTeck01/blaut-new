import React, { useState } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { 
  encryptKeyForWallet,
  decryptKeyForWallet
} from '../lib/crypto';
import { 
  getEncryptedKeyForUser,
  grantFileAccess,
  revokeFileAccess,
  FileWithAccess
} from '../utils/file';

interface FileSharingProps {
  file: FileWithAccess;
  onUpdate: () => void;
  onClose: () => void;
}

export const FileSharing: React.FC<FileSharingProps> = ({ file, onUpdate, onClose }) => {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [newUserAddress, setNewUserAddress] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [status, setStatus] = useState('');

  const handleShareFile = async () => {
    if (!newUserAddress || !address) {
      setStatus('Please enter a valid wallet address');
      return;
    }

    // Basic address validation
    if (!newUserAddress.startsWith('0x') || newUserAddress.length !== 42) {
      setStatus('Please enter a valid Ethereum address');
      return;
    }

    if (newUserAddress.toLowerCase() === address.toLowerCase()) {
      setStatus('You cannot share a file with yourself');
      return;
    }

    // Check if user already has access
    const hasAccess = file.shared_with.some(
      access => access.wallet_address.toLowerCase() === newUserAddress.toLowerCase()
    );
    if (hasAccess) {
      setStatus('User already has access to this file');
      return;
    }

    setIsSharing(true);
    setStatus('Sharing file...');

    try {
      const ownerEncryptedKey = await getEncryptedKeyForUser(file.id, address);
      if (!ownerEncryptedKey) {
        throw new Error('Could not retrieve your file key');
      }

      const fileKey = await decryptKeyForWallet(ownerEncryptedKey, address, signMessageAsync);

      const encryptedKeyForNewUser = await encryptKeyForWallet(fileKey, newUserAddress, signMessageAsync);

      await grantFileAccess(file.id, newUserAddress, encryptedKeyForNewUser, address);

      setStatus(`File shared successfully with ${newUserAddress.slice(0, 6)}...${newUserAddress.slice(-4)} 🎉`);
      setNewUserAddress('');
      onUpdate(); // Refresh the file data
      
      // Auto-close after successful share
      setTimeout(() => onClose(), 2000);

    } catch (error) {
      console.error('Sharing failed:', error);
      setStatus(`Sharing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSharing(false);
    }
  };

  const handleRevokeAccess = async (userAddress: string) => {
    if (!confirm(`Are you sure you want to revoke access for ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}?`)) {
      return;
    }

    try {
      await revokeFileAccess(file.id, userAddress);
      setStatus(`Access revoked for ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`);
      onUpdate(); // Refresh the file data
    } catch (error) {
      setStatus(`Failed to revoke access: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const formatAddress = (address: string): string => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Only show sharing interface for file owners
  if (file.access_type !== 'owner') {
    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-sm text-gray-600">
          You can only share files that you own.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-4 space-y-4">
      <h4 className="font-medium text-gray-800">🤝 Share File Access</h4>
      
      {/* Share with new user */}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Wallet Address
          </label>
          <input
            type="text"
            value={newUserAddress}
            onChange={(e) => setNewUserAddress(e.target.value)}
            placeholder="0x..."
            disabled={isSharing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
        </div>
        
        <button
          onClick={handleShareFile}
          disabled={!newUserAddress || isSharing}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium"
        >
          {isSharing ? '🔄 Sharing...' : '🤝 Grant Access'}
        </button>
      </div>

      {/* Current access list */}
      {file.shared_with && file.shared_with.length > 0 && (
        <div>
          <h5 className="text-sm font-medium text-gray-700 mb-2">
            Users with Access ({file.shared_with.length})
          </h5>
          <div className="space-y-2">
            {file.shared_with.map((access, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 rounded p-2">
                <div>
                  <span className="text-sm font-medium">
                    {formatAddress(access.wallet_address)}
                  </span>
                  <div className="text-xs text-gray-500">
                    Granted by {formatAddress(access.granted_by)} on{' '}
                    {new Date(access.granted_at).toLocaleDateString()}
                  </div>
                </div>
                
                {/* Only show revoke button if current user granted the access */}
                {access.granted_by.toLowerCase() === address?.toLowerCase() && (
                  <button
                    onClick={() => handleRevokeAccess(access.wallet_address)}
                    className="text-red-600 hover:text-red-800 text-xs font-medium"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status messages */}
      {status && (
        <div className={`p-3 rounded-md text-sm ${
          status.includes('failed') || status.includes('Failed')
            ? 'bg-red-100 text-red-700'
            : status.includes('successfully') || status.includes('🎉')
            ? 'bg-green-100 text-green-700'
            : 'bg-blue-100 text-blue-700'
        }`}>
          {status}
        </div>
      )}
    </div>
  );
};
