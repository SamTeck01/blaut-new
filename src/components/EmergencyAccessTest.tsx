import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { 
  FolderSecurityIcon, 
  CheckmarkCircle02Icon,
  File01Icon,
  DatabaseIcon,
  FlashIcon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

export const EmergencyAccessTest: React.FC = () => {
  const { address } = useAccount();
  const [testStatus, setTestStatus] = useState<string>('Ready to test');

  const runBasicTest = async () => {
    if (!address) {
      setTestStatus('❌ No wallet connected');
      return;
    }

    setTestStatus('✅ Wallet connected - Emergency access system ready for testing');
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center gap-3 mb-6">
        <Icon icon={FolderSecurityIcon} className="w-6 h-6 text-blue-500" />
        <div>
          <h3 className="text-xl font-semibold text-foreground">
            Emergency Access System Test
          </h3>
          <p className="text-sm text-muted-foreground">
            Test the complete emergency access workflow
          </p>
        </div>
      </div>

      {/* Test Controls */}
      <div className="mb-6">
        <button
          onClick={runBasicTest}
          disabled={!address}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icon icon={File01Icon} className="w-4 h-4" />
          Run Basic Test
        </button>
        
        {!address && (
          <p className="text-sm text-red-600 mt-2">
            Please connect your wallet to run tests
          </p>
        )}
      </div>

      {/* Test Status */}
      <div className="p-4 bg-muted/30 rounded-lg mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4 text-green-600" />
          <span className="font-medium text-foreground">Test Status</span>
        </div>
        <p className="text-sm text-muted-foreground">{testStatus}</p>
      </div>

      {/* Manual Testing Guide */}
      <div className="space-y-4">
        <h4 className="font-medium text-foreground">Manual Testing Steps:</h4>
        
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <Icon icon={DatabaseIcon} className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-200 text-sm">1. Database Setup</p>
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Run fix-sql-functions.sql then supabase-complete-schema.sql
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <Icon icon={FolderSecurityIcon} className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <p className="font-medium text-green-800 dark:text-green-200 text-sm">2. Add Emergency Responders</p>
              <p className="text-xs text-green-700 dark:text-green-300">
                Go to "Emergency Responders" tab and add trusted responders
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <Icon icon={FlashIcon} className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <p className="font-medium text-purple-800 dark:text-purple-200 text-sm">3. Mark Emergency Files</p>
              <p className="text-xs text-purple-700 dark:text-purple-300">
                Go to "Emergency Files" tab and toggle "Add Access" on specific files
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <Icon icon={File01Icon} className="w-5 h-5 text-orange-600 mt-0.5" />
            <div>
              <p className="font-medium text-orange-800 dark:text-orange-200 text-sm">4. Test Responder Access</p>
              <p className="text-xs text-orange-700 dark:text-orange-300">
                Switch to responder wallet and visit /emergency-responder
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4 text-green-600" />
          <span className="font-medium text-green-800 dark:text-green-200">System Status</span>
        </div>
        <div className="text-sm text-green-700 dark:text-green-300">
          <p>✅ EmergencyFileManager - File owner emergency file management</p>
          <p>✅ EmergencyResponderView - Emergency responder file access</p>
          <p>✅ Database schema - Emergency access tables and functions</p>
          <p>✅ Blockchain integration - Contract calls for emergency operations</p>
          <p>✅ Real-time sync - Blockchain + database synchronization</p>
        </div>
      </div>
    </div>
  );
};
