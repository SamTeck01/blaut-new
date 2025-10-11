import React from 'react';
import {
  Home,
  FolderKey,
  Share2,
  AlertTriangle,
  LogOut,
  X,
  PanelLeft,
  PanelRight
} from 'lucide-react';
import logo from '../assets/img/logo.png';
import { FrequentFolders } from './FrequentFolders';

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
    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-tl-lg rounded-bl-lg transition-all relative group cursor-pointer${
      active
        ? 'bg-primary/10 text-primary border-r-2 border-primary'
        : danger
        ? 'text-destructive hover:bg-destructive/10'
        : 'text-muted-foreground hover:bg-primary/5 hover:text-foreground'
    } ${collapsed ? 'justify-center' : ''}`}
    title={collapsed ? label : undefined}
  >
    {icon}
    {!collapsed && <span className="text-sm font-medium">{label}</span>}
    
    {/* Tooltip for collapsed state */}
    {collapsed && (
      <div className="absolute left-full ml-2 px-2 py-1 bg-popover border border-border rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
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
  const mainNavItems = [
    { icon: Home, label: 'Home', section: 'home' },
    { icon: FolderKey, label: 'My Vault', section: 'vault' },
    { icon: Share2, label: 'Shared with Me', section: 'shared' },
    { icon: AlertTriangle, label: 'Emergency Access', section: 'emergency' },
  ];

  const bottomNavItems = [
    { 
      icon: LogOut, 
      label: 'Log out', 
      section: 'logout', 
      danger: true,
      onClick: () => {
        // Handle logout
        console.log('Logout clicked');
      }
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
        <div className="p-6 flex items-center justify-between gap-3">
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center w-full' : ''}`}>
            <img src={logo} alt="Blault" className="w-10 h-10 flex-shrink-0" />
            {!collapsed && <span className="text-2xl font-medium text-foreground">Blault</span>}
          </div>
          
          {/* Close button for mobile */}
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1 hover:bg-accent rounded-md transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
          
          {/* Toggle button for desktop */}
          {!isMobileOpen && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:block p-1 hover:bg-accent rounded-md transition-colors"
            >
              {collapsed ? (
                <PanelLeft className="w-5 h-5 text-muted-foreground" />
              ) : (
                <PanelRight className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 pe-0 space-y-3">
          {mainNavItems.map((item) => (
            <SidebarItem
              key={item.section}
              icon={<item.icon className="w-5 h-5" />}
              label={item.label}
              active={activeSection === item.section}
              onClick={() => onSectionChange?.(item.section)}
              collapsed={collapsed}
            />
          ))}
        </nav>

        {/* Frequent Folders - Only show when not collapsed and on home */}
        {!collapsed && activeSection === 'home' && (
          <div className="px-4 pb-4">
            <FrequentFolders className="border-t border-border pt-4" />
          </div>
        )}

        {/* Bottom Actions */}
        <div className="p-4 border-t border-border space-y-1">
          {bottomNavItems.map((item) => (
            <SidebarItem
              key={item.section}
              icon={<item.icon className="w-5 h-5" />}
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
