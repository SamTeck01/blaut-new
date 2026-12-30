import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { 
  Alert01Icon, 
  FolderSecurityIcon, 
  Settings02Icon, 
  File01Icon,
  UserMultiple02Icon,
  ArrowRight01Icon,
  FavouriteIcon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { EmergencyManagement } from './EmergencyManagement';
import { EmergencyDashboard } from './EmergencyDashboard';
import { Header } from './Header';

type EmergencyView = 'overview' | 'management' | 'dashboard';

export const EmergencyAccess: React.FC = () => {
  const { address } = useAccount();
  const [currentView, setCurrentView] = useState<EmergencyView>('overview');

  if (!address) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-card rounded-lg border border-border p-6 text-center">
          <Icon icon={FolderSecurityIcon} className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Emergency Access System
          </h3>
          <p className="text-muted-foreground">
            Please connect your wallet to access emergency features.
          </p>
        </div>
      </div>
    );
  }

  // Render different views based on current selection
  if (currentView === 'management') {
    return (
      <div>
        <EmergencyManagement onBack={() => setCurrentView('overview')} />
      </div>
    );
  }

  if (currentView === 'dashboard') {
    return (
      <div>
        <EmergencyDashboard onBack={() => setCurrentView('overview')} />
      </div>
    );
  }

  // Overview page with navigation options
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <Icon icon={Alert01Icon} className="w-8 h-8 text-red-500" />
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Emergency Access System
              </h2>
              <p className="text-muted-foreground">
                Manage emergency access to your files and view files you can access during emergencies
              </p>
            </div>
          </div>
        </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Manage Emergency Access */}
        <div className="bg-card rounded-lg border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer"
             onClick={() => setCurrentView('management')}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Icon icon={Settings02Icon} className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground">
                Manage Emergency Access
              </h3>
              <p className="text-sm text-muted-foreground">
                Set up who can access your files during emergencies
              </p>
            </div>
            <Icon icon={ArrowRight01Icon} className="w-5 h-5 text-muted-foreground" />
          </div>
          
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Icon icon={UserMultiple02Icon} className="w-4 h-4" />
              <span>Add emergency responders (doctors, family)</span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon={File01Icon} className="w-4 h-4" />
              <span>Mark files as emergency accessible</span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon={FolderSecurityIcon} className="w-4 h-4" />
              <span>Control who can access what files</span>
            </div>
          </div>
        </div>

        {/* Emergency Dashboard */}
        <div className="bg-card rounded-lg border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer"
             onClick={() => setCurrentView('dashboard')}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <Icon icon={FavouriteIcon} className="w-6 h-6 text-red-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground">
                Emergency Dashboard
              </h3>
              <p className="text-sm text-muted-foreground">
                Access files during medical emergencies
              </p>
            </div>
            <Icon icon={ArrowRight01Icon} className="w-5 h-5 text-muted-foreground" />
          </div>
          
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Icon icon={File01Icon} className="w-4 h-4" />
              <span>View emergency accessible files</span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon={Alert01Icon} className="w-4 h-4" />
              <span>Download critical medical information</span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon={FolderSecurityIcon} className="w-4 h-4" />
              <span>All access logged for compliance</span>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          How Emergency Access Works
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-blue-600 font-bold">1</span>
            </div>
            <h4 className="font-medium text-foreground mb-2">Setup</h4>
            <p className="text-sm text-muted-foreground">
              Add trusted people as emergency responders and mark important files as emergency accessible
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-orange-600 font-bold">2</span>
            </div>
            <h4 className="font-medium text-foreground mb-2">Emergency</h4>
            <p className="text-sm text-muted-foreground">
              During emergencies, authorized responders can access your emergency files without your password
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-green-600 font-bold">3</span>
            </div>
            <h4 className="font-medium text-foreground mb-2">Audit</h4>
            <p className="text-sm text-muted-foreground">
              All emergency access is logged on the blockchain for security and compliance
            </p>
          </div>
        </div>
      </div>

      {/* Compliance Notice */}
      <div className="bg-muted/30 rounded-lg p-4 text-xs text-muted-foreground">
        <p className="font-medium mb-2">Emergency Access Compliance:</p>
        <p>
          This system is designed for legitimate medical emergencies only. All access is logged 
          immutably on the blockchain. Emergency responders must use this system responsibly 
          and in accordance with HIPAA and other applicable regulations.
        </p>
      </div>
      </div>
    </div>
  );
};
