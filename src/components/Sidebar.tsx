import { HugeiconsIcon as Icon, type IconSvgElement } from '@hugeicons/react';
import {
  Alert01Icon,
  Delete02Icon,
  FavouriteIcon,
  FolderLibraryIcon,
  FolderTransferIcon,
  Home01Icon,
  Layout2ColumnIcon,
  Logout02Icon,
  Settings02Icon,
  WorkflowSquare10Icon,
} from '@hugeicons/core-free-icons';
import logo from '../assets/img/logo.png';

export type Section = 'home' | 'vault' | 'shared' | 'space' | 'emergency' | 'favorites' | 'trash' | 'settings';
/** Screens that work with a wallet today. The demo also has the rest of the design. */
export type LiveSection = 'home' | 'vault' | 'shared' | 'emergency';

const ITEMS: Record<Section, { icon: IconSvgElement; label: string }> = {
  home: { icon: Home01Icon, label: 'Home' },
  vault: { icon: FolderLibraryIcon, label: 'My Vault' },
  shared: { icon: FolderTransferIcon, label: 'Shared with Me' },
  space: { icon: WorkflowSquare10Icon, label: 'Space' },
  emergency: { icon: Alert01Icon, label: 'Emergency Access' },
  favorites: { icon: FavouriteIcon, label: 'Favorites' },
  trash: { icon: Delete02Icon, label: 'Trash' },
  settings: { icon: Settings02Icon, label: 'Settings' },
};
const LIVE: LiveSection[] = ['home', 'vault', 'shared', 'emergency'];
const MAIN: Section[] = ['home', 'vault', 'shared', 'space', 'emergency'];

interface NavProps<S extends Section> {
  activeSection: Section;
  onSectionChange: (section: S) => void;
}

interface SidebarProps<S extends Section> extends NavProps<S> {
  /** Include the designed screens that only the demo has. */
  full?: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onExit: () => void;
}

export const Sidebar = <S extends Section>({
  activeSection,
  onSectionChange,
  full,
  collapsed,
  onToggleCollapse,
  onExit,
}: SidebarProps<S>) => {
  const row = (label: string, icon: IconSvgElement, onClick: () => void, active = false, danger = false) => (
    <button
      key={label}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      aria-label={label}
      title={collapsed ? label : undefined}
      className={`w-full min-h-11 shrink-0 flex items-center gap-2.5 px-4 rounded-l-lg border-r-2 cursor-pointer transition-colors ${
        active ? 'bg-primary/10 text-primary border-primary' : 'border-transparent hover:bg-primary/5'
      } ${danger ? 'text-destructive' : ''} ${collapsed ? 'justify-center' : ''}`}
    >
      <Icon icon={icon} className="w-6 h-6 shrink-0" />
      {!collapsed && label}
    </button>
  );
  const item = (section: Section) =>
    row(ITEMS[section].label, ITEMS[section].icon, () => onSectionChange(section as S), activeSection === section);

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 bg-sidebar border-r border-border pt-6 pb-4 pl-5 tall:pt-11.5 tall:pb-10 2xl:pl-8.5 overflow-y-auto transition-[width] ${
        collapsed ? 'w-26' : 'w-62 2xl:w-70'
      }`}
    >
      <div className="flex items-center gap-3.5 pr-5.5 mb-4 tall:mb-9">
        {!collapsed && (
          <>
            <img src={logo} alt="" className="w-12.5 h-12.5" />
            <span className="flex-1 text-2xl">Blault</span>
          </>
        )}
        <button
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          onClick={onToggleCollapse}
          className="w-10 h-10 -mr-2 flexCenter rounded-lg hover:bg-primary/10 cursor-pointer"
        >
          <Icon icon={Layout2ColumnIcon} className="w-6 h-6" />
        </button>
      </div>

      <nav aria-label="App" className="flex-1 flex flex-col gap-0.5 tall:gap-4">
        {(full ? MAIN : LIVE).map(item)}
        {full && (
          <>
            <hr className="my-1 tall:my-2 mr-8.5" />
            {item('favorites')}
            {item('trash')}
          </>
        )}
      </nav>

      <div className="flex flex-col gap-0.5 tall:gap-4 pt-2 tall:pt-8">
        {full && item('settings')}
        {row('Log out', Logout02Icon, onExit, false, true)}
      </div>
    </aside>
  );
};

/** Replaces the sidebar on phones and tablets. */
export const BottomBar = <S extends Section>({ activeSection, onSectionChange, full }: NavProps<S> & { full?: boolean }) => (
  <nav
    aria-label="App"
    className="lg:hidden shrink-0 flex justify-around bg-card border-t border-border rounded-t-xl pb-[env(safe-area-inset-bottom)]"
  >
    {(full ? MAIN : LIVE).map((section) => (
      <button
        key={section}
        onClick={() => onSectionChange(section as S)}
        aria-label={ITEMS[section].label}
        aria-current={activeSection === section ? 'page' : undefined}
        className={`h-18.5 w-14 flexCenter ${activeSection === section ? 'text-primary' : ''}`}
      >
        <Icon icon={ITEMS[section].icon} className="w-6 h-6" />
      </button>
    ))}
  </nav>
);
