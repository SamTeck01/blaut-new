import { Outlet, Link, useLocation } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAuth } from '../lib/hooks/useAuth';
import { LockIcon, File01Icon, Search01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

export const Layout: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link to="/dashboard" className="flex items-center gap-2">
                <Icon icon={LockIcon} className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900">BLAUT</h1>
              </Link>
              
              <nav className="hidden md:flex space-x-8">
                <Link
                  to="/dashboard"
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/dashboard')
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon icon={File01Icon} className="w-4 h-4" />
                  Files
                </Link>
                
                <Link
                  to="/debug"
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/debug')
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon icon={Search01Icon} className="w-4 h-4" />
                  Debug
                </Link>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              {user && (
                <div className="text-sm text-gray-600">
                  {user.address.slice(0, 6)}...{user.address.slice(-4)}
                </div>
              )}
              <ConnectButton />
            </div>
          </div>
        </div>
      </header>

      <main className="min-h-screen bg-background">
        <Outlet />
      </main>
    </div>
  );
};
