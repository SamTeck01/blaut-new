import React from 'react';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { Home01Icon, FolderSecurityIcon, Share08Icon, Alert01Icon, Logout03Icon, Cancel01Icon, Layout2ColumnIcon } from '@hugeicons/core-free-icons';
import logo from '../assets/img/logo.png';
import { useDisconnect } from 'wagmi';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  danger?: boolean;
  collapsed?: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, active, onClick, danger, collapsed }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 cursor-pointer ${collapsed ? 'px-4' : 'px-4'} min-h-11 rounded-tl-lg rounded-bl-lg transition-all relative group cursor-pointer hover:border-r-2 ${
      active
        ? 'bg-primary/10 text-primary border-r-2 !border-r-primary'
        : danger
        ? 'text-destructive hover:bg-destructive/10 hover:!border-r-destructive'
        : 'text-muted-foreground hover:bg-primary/5 hover:text-foreground hover:!border-r-primary'
    } ${collapsed ? 'justify-center' : ''}`}
    title={collapsed ? label : undefined}
  >
    {icon}
    {!collapsed && <span className="text-sm font-medium">{label}</span>}
    
    {/* Tooltip for collapsed state */}
    {collapsed && (
      <div className="absolute left-full ml-2 px-2 py-1 bg-popover border border-border rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none cursor-pointer z-50">
        {label}
      </div>
    )}
  </button>
);

interface SidebarProps {
  activeSection?: string;
  onSectionChange?: (section: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeSection = 'home', 
  onSectionChange,
  collapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onMobileClose
}) => {
  const { disconnect } = useDisconnect();
  const mainNavItems = [
    { icon: Home01Icon, label: 'Home', section: 'home' },
    { icon: FolderSecurityIcon, label: 'My Vault', section: 'vault' },
    { icon: Share08Icon, label: 'Shared with Me', section: 'shared' },
    { icon: Alert01Icon, label: 'Emergency Access', section: 'emergency' },
  ];

  const bottomNavItems = [
    { 
      icon: Logout03Icon, 
      label: 'Log out', 
      section: 'logout', 
      danger: true,
      onClick: () => disconnect()
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:relative inset-y-0 left-0 z-50
          bg-sidebar border-r border-border flex flex-col
          transition-all duration-300 ease-in-out
          ${collapsed ? 'w-20' : 'w-64'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo & Toggle */}
        <div className={`flex items-center gap-3 ${collapsed ? ' py-4 md:py-6 justify-center' : 'p-6 justify-between'}`}>
          <div 
            className={`flexCenter gap-3 ${collapsed ? 'w-full ' : ''}`}
          >
            <img src={logo} alt="Blaut" className="w-9 h-9 flex-shrink-0 cursor-pointer" onClick={onToggleCollapse}/>
            {!collapsed && <span className="text-xl font-semibold text-primary-text">Blaut</span>}
          </div>
          
          {/* Close button for mobile */}
          {isMobileOpen && (
            <button
              aria-label="Close menu"
              onClick={onMobileClose}
              className="lg:hidden w-11 h-11 flexCenter hover:bg-accent rounded-md transition-colors"
            >
              <Icon icon={Cancel01Icon} className="w-5 h-5 text-foreground" />
            </button>
          )}
          
          {/* Toggle button for desktop */}
          {!isMobileOpen && (
            <button
              aria-label="Collapse menu"
              onClick={onToggleCollapse}
              className={`cursor-pointer p-1 hover:bg-accent rounded-md transition-colors ${collapsed ? 'hidden' : 'block'}`}
            >
              {!collapsed && (
                <Icon icon={Layout2ColumnIcon} className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 pe-0 space-y-3">
          {mainNavItems.map((item) => (
            <SidebarItem
              key={item.section}
              icon={<Icon icon={item.icon} className="w-5 h-5" />}
              label={item.label}
              active={activeSection === item.section}
              onClick={() => onSectionChange?.(item.section)}
              collapsed={collapsed}
            />
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-border space-y-1">
          {bottomNavItems.map((item) => (
            <SidebarItem
              key={item.section}
              icon={<Icon icon={item.icon} className="w-5 h-5" />}
              label={item.label}
              danger={item.danger}
              onClick={item.onClick || (() => onSectionChange?.(item.section))}
              collapsed={collapsed}
            />
          ))}
        </div>
      </aside>
    </>
  );
};
