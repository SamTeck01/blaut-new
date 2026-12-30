import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Sidebar } from './Sidebar';

const SECTION_PATHS: Record<string, string> = {
  home: '/dashboard',
  vault: '/vault',
  shared: '/shared',
  emergency: '/emergency',
};

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection =
    Object.keys(SECTION_PATHS).find((section) => location.pathname.startsWith(SECTION_PATHS[section])) ?? 'home';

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
    <div className="flex h-dvh bg-background">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={(section) => navigate(SECTION_PATHS[section] ?? '/dashboard')}
        collapsed={sidebarCollapsed && !mobileMenuOpen}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        isMobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <div className="relative flex-1 min-w-0 flex flex-col min-h-0">
        <button
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open menu"
          className="lg:hidden absolute top-2 left-2 z-30 w-11 h-11 flexCenter rounded-lg hover:bg-accent transition-colors"
        >
          <Icon icon={Menu01Icon} className="w-6 h-6 text-foreground" />
        </button>

        <div className="flex-1 bg-background overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
