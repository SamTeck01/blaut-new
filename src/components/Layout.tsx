import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDisconnect } from 'wagmi';
import { BottomBar, Sidebar, type LiveSection } from './Sidebar';

const SECTION_PATHS: Record<LiveSection, string> = {
  home: '/dashboard',
  vault: '/vault',
  shared: '/shared',
  emergency: '/emergency',
};

export const Layout: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { disconnect } = useDisconnect();
  const [collapsed, setCollapsed] = useState(false);

  const sections = Object.keys(SECTION_PATHS) as LiveSection[];
  const activeSection = sections.find((section) => pathname.startsWith(SECTION_PATHS[section])) ?? 'home';
  const openSection = (section: LiveSection) => navigate(SECTION_PATHS[section]);

  return (
    <div className="flex h-dvh bg-card lg:bg-background">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={openSection}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        onExit={() => disconnect()}
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto">
          <Outlet />
        </div>
        <BottomBar activeSection={activeSection} onSectionChange={openSection} />
      </div>
    </div>
  );
};
