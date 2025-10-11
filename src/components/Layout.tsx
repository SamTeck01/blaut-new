import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Sidebar } from './Sidebar';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Determine active section based on route
  const getSectionFromPath = (path: string) => {
    if (path === '/dashboard') return 'home';
    if (path === '/vault') return 'vault';
    if (path === '/shared') return 'shared';
    if (path === '/emergency') return 'emergency';
    if (path === '/emergency-responder') return 'emergency-responder';
    if (path === '/debug') return 'debug';
    return 'home';
  };

  // Handle section navigation
  const handleSectionChange = (section: string) => {
    if (section === 'home') navigate('/dashboard');
    else if (section === 'vault') navigate('/vault');
    else if (section === 'shared') navigate('/shared');
    else if (section === 'emergency') navigate('/emergency');
    else if (section === 'emergency-responder') navigate('/emergency-responder');
    else if (section === 'debug') navigate('/debug');
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu on window resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar 
        activeSection={getSectionFromPath(location.pathname)} 
        onSectionChange={handleSectionChange}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        isMobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />
      
      <div className="flex-1 flex flex-col min-h-0">
        {/* Mobile Menu Button */}
        <div className="lg:hidden fixed top-4 left-4 z-30">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 bg-card border border-border rounded-lg shadow-lg hover:bg-accent transition-colors"
          >
            <Icon icon={Menu01Icon} className="w-6 h-6 text-foreground" />
          </button>
        </div>
        
        {/* Main Content Area - Scrollable */}
        <div className="flex-1 bg-background overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
