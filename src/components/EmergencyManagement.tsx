import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  FolderSecurityIcon, 
  Add01Icon, 
  Delete02Icon, 
  UserMultiple02Icon, 
  Alert01Icon,
  Cancel01Icon,
  Loading03Icon,
  Copy01Icon,
  ArrowLeft01Icon,
  CheckmarkCircle02Icon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { useEmergencyAccess, useGetMyEmergencyResponders } from '../lib/hooks/useEmergencyAccess';
import { Header } from './Header';
import { EmergencyFileManager } from './EmergencyFileManager';

interface EmergencyResponder {
  address: string;
  addedAt: string;
  nickname: string;
}

interface EmergencyManagementProps {
  onBack?: () => void;
}

export const EmergencyManagement: React.FC<EmergencyManagementProps> = ({ onBack }) => {
  const { address } = useAccount();
  const [responders, setResponders] = useState<EmergencyResponder[]>([]);
  const [newResponderAddress, setNewResponderAddress] = useState('');
  const [newResponderNickname, setNewResponderNickname] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [activeTab, setActiveTab] = useState<'responders' | 'files'>('responders');

  const { addEmergencyResponder, removeEmergencyResponder, isPending } = useEmergencyAccess();
  const { data: contractResponders, isLoading: loadingResponders, refetch } = useGetMyEmergencyResponders(address);

  useEffect(() => {
    if (contractResponders && Array.isArray(contractResponders)) {
      const formattedResponders = contractResponders.map((addr: string) => {
        const existingResponder = responders.find(r => r.address === addr);
        return {
          address: addr,
          addedAt: existingResponder?.addedAt || new Date().toISOString().split('T')[0],
          nickname: existingResponder?.nickname || `Responder ${addr.slice(-4)}`
        };
      });
      setResponders(formattedResponders);
    } else {
      setResponders([]);
    }
  }, [contractResponders]);

  const handleAddResponder = async () => {
    if (!newResponderAddress.trim()) {
      setMessage({ type: 'error', text: 'Please enter a wallet address' });
      return;
    }

    if (!newResponderAddress.startsWith('0x') || newResponderAddress.length !== 42) {
      setMessage({ type: 'error', text: 'Please enter a valid wallet address' });
      return;
    }

    if (responders.some(r => r.address.toLowerCase() === newResponderAddress.toLowerCase())) {
      setMessage({ type: 'error', text: 'This responder has already been added' });
      return;
    }

    try {
      await addEmergencyResponder(newResponderAddress, newResponderNickname);
      
      setNewResponderAddress('');
      setNewResponderNickname('');
      setShowAddForm(false);
      setMessage({ type: 'success', text: 'Emergency responder added successfully!' });
      
      // Refetch to get actual blockchain state
      setTimeout(() => refetch(), 3000);
    } catch (error) {
      console.error('Failed to add emergency responder:', error);
      setMessage({ type: 'error', text: 'Failed to add emergency responder' });
    }
  };

  const handleRemoveResponder = async (responderAddress: string) => {
    if (!confirm('Are you sure you want to remove this emergency responder?')) return;

    try {
      await removeEmergencyResponder(responderAddress);
      setMessage({ type: 'success', text: 'Emergency responder removed successfully!' });
      setTimeout(() => refetch(), 2000);
    } catch (error) {
      console.error('Failed to remove emergency responder:', error);
      setMessage({ type: 'error', text: 'Failed to remove emergency responder' });
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage({ type: 'success', text: 'Address copied to clipboard!' });
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      setMessage({ type: 'error', text: 'Failed to copy address' });
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const clearMessage = () => {
    setTimeout(() => setMessage(null), 5000);
  };

  useEffect(() => {
    if (message) {
      clearMessage();
    }
  }, [message]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {onBack && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <button onClick={onBack} className="hover:text-foreground transition-colors">
              Emergency Access
            </button>
            <span>›</span>
            <span className="text-foreground">Management</span>
          </div>
        )}

        {/* Header */}
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {onBack && (
                <button
                  onClick={onBack}
                  className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
                  title="Back to Emergency Access"
                >
                  <Icon icon={ArrowLeft01Icon} className="w-5 h-5 text-muted-foreground" />
                </button>
              )}
              <Icon icon={FolderSecurityIcon} className="w-8 h-8 text-blue-500" />
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Emergency Access Management
                </h2>
                <p className="text-muted-foreground">
                  Manage who can access your files during emergencies
                </p>
              </div>
            </div>
          </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Icon icon={Alert01Icon} className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800 dark:text-blue-200">
              <p className="font-medium mb-1">How Emergency Access Works:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Add trusted people (doctors, family) as emergency responders</li>
                <li>Mark specific files as "emergency accessible"</li>
                <li>Emergency responders can access those files without your password</li>
                <li>All access is logged on the blockchain for security</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-card rounded-lg border border-border">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('responders')}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === 'responders'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50 dark:bg-blue-900/20'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Icon icon={UserMultiple02Icon} className="w-4 h-4" />
              Emergency Responders ({responders.length})
            </div>
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === 'files'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50 dark:bg-blue-900/20'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Icon icon={FolderSecurityIcon} className="w-4 h-4" />
              Emergency Files
            </div>
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'responders' ? (
            <RespondersTab
              responders={responders}
              showAddForm={showAddForm}
              setShowAddForm={setShowAddForm}
              newResponderAddress={newResponderAddress}
              setNewResponderAddress={setNewResponderAddress}
              newResponderNickname={newResponderNickname}
              setNewResponderNickname={setNewResponderNickname}
              handleAddResponder={handleAddResponder}
              handleRemoveResponder={handleRemoveResponder}
              copyToClipboard={copyToClipboard}
              formatAddress={formatAddress}
              loadingResponders={loadingResponders}
              isPending={isPending}
              refetch={refetch}
            />
          ) : (
            <EmergencyFileManager />
          )}
        </div>
      </div>

      {message && (
        <div className={`rounded-lg border p-4 ${
          message.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200' 
            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
            ) : (
              <Icon icon={Cancel01Icon} className="w-4 h-4" />
            )}
            <span className="text-sm">{message.text}</span>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};

interface RespondersTabProps {
  responders: EmergencyResponder[];
  showAddForm: boolean;
  setShowAddForm: (show: boolean) => void;
  newResponderAddress: string;
  setNewResponderAddress: (address: string) => void;
  newResponderNickname: string;
  setNewResponderNickname: (nickname: string) => void;
  handleAddResponder: () => void;
  handleRemoveResponder: (address: string) => void;
  copyToClipboard: (text: string) => void;
  formatAddress: (address: string) => string;
  loadingResponders: boolean;
  isPending: boolean;
  refetch: () => void;
}

const RespondersTab: React.FC<RespondersTabProps> = ({
  responders,
  showAddForm,
  setShowAddForm,
  newResponderAddress,
  setNewResponderAddress,
  newResponderNickname,
  setNewResponderNickname,
  handleAddResponder,
  handleRemoveResponder,
  copyToClipboard,
  formatAddress,
  loadingResponders,
  isPending,
  refetch
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold text-foreground">
          Manage Emergency Responders
        </h4>
        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            className="px-3 py-2 border border-border rounded-lg hover:bg-muted/50"
          >
            Refresh
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Icon icon={Add01Icon} className="w-4 h-4" />
            Add Responder
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-muted/30 rounded-lg p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Wallet Address *
            </label>
            <input
              type="text"
              value={newResponderAddress}
              onChange={(e) => setNewResponderAddress(e.target.value.trim())}
              placeholder="0x742d35Cc6634C0532925a3b8D..."
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isPending}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Nickname (Optional)
            </label>
            <input
              type="text"
              value={newResponderNickname}
              onChange={(e) => setNewResponderNickname(e.target.value)}
              placeholder="Dr. Sarah, Family Doctor, etc."
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isPending}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAddResponder}
              disabled={isPending}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
              ) : (
                <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
              )}
              Add Responder
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-muted/50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {loadingResponders ? (
        <div className="text-center py-8">
          <Icon icon={Loading03Icon} className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" />
          <p className="text-muted-foreground">Loading emergency responders...</p>
        </div>
      ) : responders.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Icon icon={FolderSecurityIcon} className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No emergency responders added yet</p>
          <p className="text-sm">Add trusted people who can access your emergency files</p>
        </div>
      ) : (
        <div className="space-y-3">
          {responders.map((responder) => (
            <div key={responder.address} className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <Icon icon={FolderSecurityIcon} className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {responder.nickname}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{formatAddress(responder.address)}</span>
                      <button
                        onClick={() => copyToClipboard(responder.address)}
                        className="hover:text-foreground transition-colors"
                        title="Copy address"
                      >
                        <Icon icon={Copy01Icon} className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Added on {responder.addedAt}
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleRemoveResponder(responder.address)}
                disabled={isPending}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                title="Remove responder"
              >
                <Icon icon={Delete02Icon} className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
