import {
  Add01Icon,
  Album02Icon,
  ContactIcon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  FavouriteIcon,
  File02Icon,
  FileEmpty02Icon,
  Files01Icon,
  Folder02Icon,
  FolderAddIcon,
  FolderTransferIcon,
  InformationCircleIcon,
  MoveIcon,
  Notification02Icon,
  PencilEdit01Icon,
  UndoIcon,
  UserAdd01Icon,
  Video02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon, type IconSvgElement } from '@hugeicons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import emergencyArt from '../../assets/img/EmergencyAccessIllustration.svg';
import trashArt from '../../assets/img/trash.svg';
import favoritesArt from '../../assets/img/trusted-contacts.svg';
import { BottomBar, Sidebar, type Section } from '../Sidebar';
import { TopBar, barButton } from '../TopBar';
import { EmergencyBanner } from '../public/EmergencySteps';
import { Dialog, fieldClass } from '../ui/Dialog';
import {
  ActionTile,
  AddButton,
  COLUMNS,
  FileList,
  FolderCard,
  SectionTitle,
  StatTile,
  TypeIcon,
  ViewToggle,
  fileTypeLabel,
  useFileFilter,
  type ViewMode,
} from '../ui/vault';
import { DemoSettings, tabClass } from './DemoSettings';
import { SpaceBoard, SpaceList } from './DemoSpaces';
import { ACCOUNT, demoContacts, demoItems, demoSpaces, toRow, type DemoItem } from './data';
import { FileViewer } from './FileViewer';
import { SAMPLES, download as saveFile } from './samples';
import { ActionMenu, Notifications, ProfileMenu, type Action } from './panels';

/** The whole app with made-up data. Nothing here touches a server, a wallet or the blockchain. */

const STORE = 'blault-demo';
/** What the visitor changed earlier in this tab, if anything. */
const restore = (): { items: DemoItem[]; contacts: typeof demoContacts; spaces: typeof demoSpaces } | null => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? 'null');
  } catch {
    return null;
  }
};

const TITLES: Record<Section, string> = {
  home: 'Home',
  vault: 'My Vault',
  shared: 'Shared with me',
  space: 'Spaces',
  emergency: 'Emergency Access',
  favorites: 'Favorites',
  trash: 'Trash',
  settings: 'Settings',
};
const TABLES = { vault: COLUMNS.vault, shared: COLUMNS.shared, favorites: COLUMNS.vault, trash: COLUMNS.trash };
type TableSection = keyof typeof TABLES;

/** A question the visitor answers by typing, for example a folder name. */
interface Prompt {
  title: string;
  icon: IconSvgElement;
  label: string;
  value?: string;
  action: string;
  /** A second box that may be left empty. */
  extra?: string;
  /** Quick answers to pick from. */
  suggestions?: string[];
  onSubmit: (text: string, extra: string) => void;
}

const PromptDialog: React.FC<{ prompt: Prompt; onClose: () => void }> = ({ prompt, onClose }) => {
  const [text, setText] = useState(prompt.value ?? '');
  const [extra, setExtra] = useState('');
  return (
    <Dialog
      title={prompt.title}
      icon={prompt.icon}
      action={prompt.action}
      disabled={!text.trim()}
      onClose={onClose}
      onAction={() => {
        prompt.onSubmit(text.trim(), extra.trim());
        onClose();
      }}
    >
      <input
        autoFocus
        maxLength={60}
        aria-label={prompt.label}
        placeholder={prompt.label}
        value={text}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setText(event.target.value)}
        className={fieldClass}
      />
      {prompt.extra && (
        <input
          aria-label={prompt.extra}
          placeholder={prompt.extra}
          value={extra}
          onChange={(event) => setExtra(event.target.value)}
          className={`${fieldClass} mt-3`}
        />
      )}
      {!!prompt.suggestions?.length && (
        <div className="mt-4 flex flex-wrap gap-2">
          {prompt.suggestions.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={text === name}
              onClick={() => setText(name)}
              className={`min-h-9 px-4 rounded-full border text-sm cursor-pointer ${text === name ? 'border-primary text-primary bg-primary/10' : 'border-border text-primary-text hover:bg-primary/5'}`}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </Dialog>
  );
};

/** Pick one or more entries from a list. */
const PickDialog: React.FC<{
  title: string;
  icon: IconSvgElement;
  action: string;
  options: { id: string; name: string; folder?: boolean }[];
  many?: boolean;
  empty: string;
  onSubmit: (ids: string[]) => void;
  onClose: () => void;
}> = ({ title, icon, action, options, many, empty, onSubmit, onClose }) => {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <Dialog
      title={title}
      icon={icon}
      action={action}
      disabled={!picked.length}
      onClose={onClose}
      onAction={() => {
        onSubmit(picked);
        onClose();
      }}
    >
      {options.length === 0 && <p>{empty}</p>}
      <div className="max-h-72 overflow-y-auto">
        {options.map(({ id, name, folder }) => (
          <button
            key={id}
            type="button"
            aria-pressed={picked.includes(id)}
            onClick={() => setPicked(!many ? [id] : picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id])}
            className={`w-full min-h-11 px-3 flex items-center gap-3 rounded-lg text-left text-primary-text cursor-pointer ${
              picked.includes(id) ? 'bg-primary/10' : 'hover:bg-primary/5'
            }`}
          >
            <TypeIcon name={name} folder={folder} />
            <span className="truncate">{name}</span>
          </button>
        ))}
      </div>
    </Dialog>
  );
};

const Empty: React.FC<{ art?: string; title: string; children?: React.ReactNode }> = ({ art, title, children }) => (
  <div className="rounded-xl border border-dashed border-border bg-background lg:bg-card px-6 py-12 lg:py-24 text-center">
    {art && <img src={art} alt="" className="mx-auto mb-3 w-50 h-50" />}
    <p className="text-xl lg:text-3xl font-medium text-primary-text">{title}</p>
    {children && <p className="mt-1 mx-auto max-w-sm">{children}</p>}
  </div>
);

export const DemoApp: React.FC<{ className?: string; /** A still picture of the app: always the original samples. */ preview?: boolean }> = ({
  className = 'h-dvh',
  preview,
}) => {
  const [saved] = useState(() => (preview ? null : restore()));
  const navigate = useNavigate();
  const picker = useRef<HTMLInputElement>(null);
  /** What to do with the file chosen in the file picker. */
  const onPicked = useRef<(files: File[]) => void>(() => {});
  /** Files added to a space, by name. */
  const spaceFiles = useRef(new Map<string, File>());
  const [section, setSection] = useState<Section>('home');
  const [folder, setFolder] = useState<string | null>(null);
  const [spaceId, setSpaceId] = useState<string | null>(null);
  const [tab, setTab] = useState<'contacts' | 'files' | 'shared'>('contacts');
  const [collapsed, setCollapsed] = useState(false);
  const [view, setView] = useState<ViewMode>('list');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState(saved?.items ?? demoItems);
  const [contacts, setContacts] = useState(saved?.contacts ?? demoContacts);
  const [spaces, setSpaces] = useState(saved?.spaces ?? demoSpaces);
  const [selected, setSelected] = useState<string[]>([]);
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [dialog, setDialog] = useState<{ kind: 'move' | 'info'; item: DemoItem } | { kind: 'emergency' } | null>(null);
  const [panel, setPanel] = useState<'account' | 'notifications' | null>(null);
  const [menu, setMenu] = useState<{ item: DemoItem; top: number; left: number } | null>(null);
  const [allRead, setAllRead] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [adding, setAdding] = useState<{ text: string; done: number } | null>(null);
  const [opened, setOpened] = useState<{ name: string; details: string; sample?: string; file?: File } | null>(null);
  const setNotice = (text: string, undo?: () => void) => setToast(text ? { text, undo } : null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (preview) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ items: items.map((item) => ({ ...item, file: undefined })), contacts, spaces }));
    } catch {
      // Storage is full or blocked. The demo still works, it just starts over on refresh.
    }
  }, [preview, items, contacts, spaces]);
  const reset = () => {
    setItems(demoItems);
    setContacts(demoContacts);
    setSpaces(demoSpaces);
    go('home');
    setNotice('The demo is back to how it started.');
  };
  const closeMenu = useCallback(() => setMenu(null), []);
  const closePanel = useCallback(() => setPanel(null), []);

  const go = (next: Section, openFolder: string | null = null) => {
    setSection(next);
    setFolder(openFolder);
    setSpaceId(null);
    setSearch('');
    setSelected([]);
    setNotice('');
    setPanel(null);
  };
  const update = (ids: string[], change: Partial<DemoItem>, text: string) => {
    const before = items;
    setItems((current) => current.map((item) => (ids.includes(item.id) ? { ...item, ...change } : item)));
    setSelected([]);
    setNotice(text, () => setItems(before));
  };

  const pickFiles = (handler: (files: File[]) => void) => {
    onPicked.current = handler;
    picker.current?.click();
  };
  const upload = () =>
    pickFiles((files) => {
      const what = files.length === 1 ? files[0].name : `${files.length} files`;
      const parent = folder ?? undefined;
      let done = 0;
      setNotice('');
      setAdding({ text: `Adding ${what}`, done });
      const timer = setInterval(() => {
        done += 20;
        if (done < 100) return setAdding({ text: `Adding ${what}`, done });
        clearInterval(timer);
        setAdding(null);
        setItems((current) => [
          ...files.map((file) => ({ id: crypto.randomUUID(), name: file.name, size: file.size, age: 0, activity: 'Created', parent, file })),
          ...current,
        ]);
        setNotice(`Added ${what} to ${parent ?? 'My Vault'}.`);
      }, 180);
    });
  const open = (item: DemoItem) => {
    const { type, size, owner } = toRow(item);
    setOpened({ name: item.name, details: `${type} • ${size} • ${item.from ? `Shared by ${owner}` : 'Owned by me'}`, sample: item.sample, file: item.file });
    setItems((current) => current.map((other) => (other.id === item.id ? { ...other, seen: true } : other)));
  };
  const downloadFile = (file: { name: string; sample?: string; file?: File }) =>
    saveFile(file.name, SAMPLES[file.sample ?? ''], file.file).then(
      (name) => setNotice(name ? `Downloaded ${name}.` : `${file.name} can be opened here, but not downloaded in the demo.`),
      () => setNotice(`${file.name} could not be downloaded.`)
    );
  const createFolder = () =>
    setPrompt({
      title: 'Create New folder',
      icon: FolderAddIcon,
      label: 'Folder name',
      value: 'Untitled folder',
      action: 'Create',
      onSubmit: (name) => {
        if (items.some((item) => item.folder && item.name === name)) return setNotice(`There is already a folder called ${name}.`);
        setItems((current) => [{ id: crypto.randomUUID(), name, folder: true, size: 0, age: 0, activity: 'Created' }, ...current]);
        setNotice(`Created the folder ${name}.`);
      },
    });

  const matches = (item: DemoItem) => item.name.toLowerCase().includes(search.trim().toLowerCase());
  const live = items.filter((item) => !item.trashed);
  const mine = live.filter((item) => !item.from);
  const shared = live.filter((item) => item.from);
  const folders = mine.filter((item) => item.folder);
  const inSection: Record<TableSection, DemoItem[]> = {
    vault: folder ? mine.filter((item) => item.parent === folder) : mine,
    shared,
    favorites: live.filter((item) => item.favorite),
    trash: items.filter((item) => item.trashed),
  };
  const table = section in TABLES ? (section as TableSection) : null;
  const space = spaces.find((s) => s.id === spaceId);

  const row = (item: DemoItem) => ({
    ...toRow(item, items),
    onOpen: item.trashed ? undefined : item.folder ? () => go('vault', item.name) : () => open(item),
    onMenu: (event: React.MouseEvent) => {
      const box = event.currentTarget.getBoundingClientRect();
      setMenu({ item, top: box.bottom, left: box.right });
    },
  });
  const { visible, controls } = useFileFilter((table ? inSection[table] : []).filter(matches).map(row));

  const actions = (item: DemoItem): Action[] => {
    if (item.trashed)
      return [
        { icon: UndoIcon, label: 'Restore', onSelect: () => update([item.id], { trashed: false }, `Restored ${item.name}.`) },
        {
          icon: Delete02Icon,
          label: 'Delete forever',
          danger: true,
          onSelect: () => {
            setItems((current) => current.filter((other) => other.id !== item.id));
            setNotice(`Deleted ${item.name}.`);
          },
        },
      ];
    const favorite = {
      icon: FavouriteIcon,
      label: item.favorite ? 'Remove from favorites' : 'Add to favorites',
      onSelect: () => update([item.id], { favorite: !item.favorite }, `${item.name} ${item.favorite ? 'removed from' : 'added to'} favorites.`),
    };
    const info = { icon: InformationCircleIcon, label: 'File info', divider: true, onSelect: () => setDialog({ kind: 'info', item }) };
    const download = {
      icon: Download01Icon,
      label: 'Download',
      onSelect: () => void downloadFile(item),
    };
    if (item.from) return [download, favorite, info];
    return [
      ...(item.folder ? [] : [download]),
      {
        icon: UserAdd01Icon,
        label: 'Share',
        divider: !item.folder,
        onSelect: () =>
          setPrompt({
            title: `Share ${item.name}`,
            icon: UserAdd01Icon,
            label: 'Name or wallet address',
            action: 'Share',
            suggestions: contacts.map((contact) => contact.name),
            onSubmit: (who) =>
              update([item.id], { sharedWith: [...new Set([...(item.sharedWith ?? []), who])] }, `${item.name} is now shared with ${who}.`),
          }),
      },
      {
        icon: PencilEdit01Icon,
        label: 'Rename',
        divider: true,
        onSelect: () =>
          setPrompt({
            title: 'Rename',
            icon: PencilEdit01Icon,
            label: 'New name',
            value: item.name,
            action: 'Rename',
            onSubmit: (name) => {
              if (item.folder) setItems((current) => current.map((other) => (other.parent === item.name ? { ...other, parent: name } : other)));
              update([item.id], { name }, `Renamed to ${name}.`);
            },
          }),
      },
      ...(item.folder ? [] : [{ icon: MoveIcon, label: 'Move', onSelect: () => setDialog({ kind: 'move', item }) }]),
      favorite,
      info,
      {
        icon: Delete02Icon,
        label: 'Move to trash',
        danger: true,
        onSelect: () => update([item.id], { trashed: true, emergency: false }, `${item.name} moved to trash.`),
      },
    ];
  };

  const count = (...labels: string[]) =>
    (table ? inSection[table] : []).filter((item) => !item.folder && labels.includes(fileTypeLabel(item.name))).length;
  const fileCount = (table ? inSection[table] : []).filter((item) => !item.folder).length;
  const documents = count('PDF', 'DOCS', 'XLS', 'PPTX');
  const uploadTiles = (
    <>
      <ActionTile kind="upload" label="Upload" onClick={upload} />
      <ActionTile kind="create" label="Create" onClick={createFolder} />
    </>
  );
  const emergencyItems = live.filter((item) => item.emergency && !!item.from === (tab === 'shared') && matches(item));

  const addSpace = () =>
    setPrompt({
      title: 'Create Space',
      icon: Add01Icon,
      label: 'Space name',
      action: 'Create',
      onSubmit: (name) => {
        const created = { id: crypto.randomUUID(), name, body: 'Encrypted shared workspace for secure collaboration', columns: [{ name: 'General', files: [] }] };
        setSpaces((current) => [...current, created]);
        setSpaceId(created.id);
      },
    });
  const updateSpace = (change: (columns: typeof demoSpaces[number]['columns']) => typeof demoSpaces[number]['columns']) =>
    setSpaces((current) => current.map((s) => (s.id === spaceId ? { ...s, columns: change(s.columns) } : s)));

  return (
    <div className={`relative flex flex-col bg-card lg:bg-background ${className}`}>
      <p className="shrink-0 bg-primary/10 text-primary-text text-center text-xs px-4 py-1.5">
        <strong className="font-semibold">Demo</strong> with sample files. <span className="max-sm:hidden">Nothing leaves your browser.</span>{' '}
        <button onClick={reset} className="underline cursor-pointer">
          Start over
        </button>
      </p>
      <div className="flex flex-1 min-h-0">
        <Sidebar<Section>
          full
          activeSection={section}
          onSectionChange={(next) => go(next)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          onExit={() => navigate('/')}
        />
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex-1 min-h-0 overflow-y-auto">
            <TopBar
              title={
                folder || space ? (
                  <>
                    {TITLES[section]} <span className="text-lg">›</span> <span className="text-primary-text">{folder ?? space?.name}</span>
                  </>
                ) : (
                  TITLES[section]
                )
              }
              hideTitleOnPhone={section === 'home'}
              search={search}
              onSearchChange={setSearch}
              avatar={ACCOUNT.avatar}
              onAccount={() => setPanel('account')}
            >
              <button aria-label="Notifications" onClick={() => setPanel('notifications')} className={barButton}>
                <Icon icon={Notification02Icon} className="w-6 h-6" />
                {!allRead && <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-destructive" />}
              </button>
            </TopBar>
            <input
              ref={picker}
              type="file"
              multiple
              aria-label="Upload a file"
              className="hidden"
              onChange={(event) => {
                const files = [...(event.target.files ?? [])];
                event.target.value = '';
                if (files.length) onPicked.current(files);
              }}
            />

            <main className="px-4 sm:px-6 lg:px-10 2xl:px-16 pt-1 lg:pt-5 tall:lg:pt-7 pb-28 sm:pb-14 space-y-8 tall:lg:space-y-10">
              {section === 'home' && (
                <>
                  <div className="hidden sm:grid grid-cols-2 md:grid-cols-5 gap-3 2xl:gap-6">
                    {uploadTiles}
                    <StatTile value={mine.filter((item) => !item.folder).length} label="Total Files" icon={FileEmpty02Icon} />
                    <StatTile value={folders.length} label="Total Folder" icon={Folder02Icon} />
                    <StatTile value={shared.length} label="Shared" icon={FolderTransferIcon} />
                  </div>
                  {!search && folders.length > 0 && (
                    <section className="hidden sm:block">
                      <SectionTitle>Frequent folders</SectionTitle>
                      <div className="mt-6 grid grid-cols-2 xl:grid-cols-4 gap-x-4 2xl:gap-x-8 gap-y-3">
                        {folders.slice(0, 4).map((item) => (
                          <FolderCard key={item.id} name={item.name} note="In My Vault" onOpen={() => go('vault', item.name)} onMenu={row(item).onMenu} />
                        ))}
                      </div>
                    </section>
                  )}
                  <section>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <SectionTitle>Recent files</SectionTitle>
                      <ViewToggle value={view} onChange={setView} />
                    </div>
                    {live.some(matches) ? (
                      <FileList
                        view={view}
                        columns={COLUMNS.recent}
                        rows={live.filter(matches).sort((a, b) => (a.seen ? 0 : a.age) - (b.seen ? 0 : b.age)).slice(0, 8).map(row)}
                      />
                    ) : (
                      <Empty title="No files match your search." />
                    )}
                  </section>
                </>
              )}

              {table && (
                <>
                  <div className="hidden sm:grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 2xl:gap-6">
                    {uploadTiles}
                    <StatTile value={documents} label="Documents" icon={File02Icon} />
                    <StatTile value={count('Photo')} label="Photos" icon={Album02Icon} />
                    <StatTile value={count('Video')} label="Videos" icon={Video02Icon} />
                    <StatTile value={fileCount - documents - count('Photo', 'Video')} label="Other" icon={Files01Icon} />
                  </div>
                  <section>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5 lg:mb-6">
                      {selected.length ? (
                        <div className="flex flex-wrap items-center gap-3 min-h-11 text-primary-text">
                          <span>{selected.length} selected</span>
                          {table === 'trash' ? (
                            <button className="text-primary cursor-pointer" onClick={() => update(selected, { trashed: false }, 'Restored.')}>
                              Restore
                            </button>
                          ) : (
                            <>
                              <button className="text-primary cursor-pointer" onClick={() => update(selected, { favorite: true }, 'Added to favorites.')}>
                                Add to favorites
                              </button>
                              {table === 'vault' && (
                                <button className="text-destructive cursor-pointer" onClick={() => update(selected, { trashed: true, emergency: false }, 'Moved to trash.')}>
                                  Move to trash
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      ) : (
                        controls
                      )}
                      <ViewToggle value={view} onChange={setView} />
                    </div>
                    {visible.length ? (
                      <FileList rows={visible} view={view} columns={TABLES[table]} selection={{ ids: selected, onChange: setSelected }} />
                    ) : inSection[table].length ? (
                      <Empty title="No files match." />
                    ) : table === 'favorites' ? (
                      <Empty art={favoritesArt} title="No favorites yet!">
                        Mark important files or folders as favorites for quick access.
                      </Empty>
                    ) : table === 'trash' ? (
                      <Empty art={trashArt} title="Trash is empty!">
                        Files you delete are kept here until you remove them.
                      </Empty>
                    ) : (
                      <Empty title="File empty!">Upload a file or create a folder to get started.</Empty>
                    )}
                  </section>
                </>
              )}

              {section === 'space' &&
                (space ? (
                  <SpaceBoard
                    space={space}
                    onBack={() => setSpaceId(null)}
                    onShare={() =>
                      setPrompt({
                        title: `Share ${space.name}`,
                        icon: UserAdd01Icon,
                        label: 'Name or wallet address',
                        action: 'Share',
                        onSubmit: (who) => setNotice(`${who} was invited to ${space.name}.`),
                      })
                    }
                    onDelete={() => {
                      setSpaces((current) => current.filter((s) => s.id !== space.id));
                      setSpaceId(null);
                      setNotice(`Deleted ${space.name}.`);
                    }}
                    onNewColumn={() =>
                      setPrompt({
                        title: 'New Column',
                        icon: Add01Icon,
                        label: 'Column name',
                        action: 'Create',
                        onSubmit: (name) =>
                          updateSpace((columns) => (columns.some((c) => c.name === name) ? columns : [...columns, { name, files: [] }])),
                      })
                    }
                    onOpenFile={(name) =>
                      setOpened({ name, details: `${fileTypeLabel(name)} • In ${space.name}`, sample: name, file: spaceFiles.current.get(name) })
                    }
                    onUpload={(name) =>
                      pickFiles((files) => {
                        files.forEach((file) => spaceFiles.current.set(file.name, file));
                        updateSpace((columns) => columns.map((c) => (c.name === name ? { ...c, files: [...c.files, ...files.map((file) => file.name)] } : c)));
                      })
                    }
                  />
                ) : (
                  <SpaceList
                    spaces={spaces.filter((s) => s.name.toLowerCase().includes(search.trim().toLowerCase()))}
                    onOpen={(id) => {
                      setSpaceId(id);
                      setSearch('');
                    }}
                    onNew={addSpace}
                  />
                ))}

              {section === 'emergency' && (
                <>
                  <EmergencyBanner
                    title="Be prepared for life’s what-ifs."
                    body="Blault ensures your vital files are always reachable. Add trusted responders who can securely access them when it matters most — no password needed."
                    art={emergencyArt}
                  >
                    <Link to="/how-it-works" className="mt-3 inline-flex items-center min-h-11 text-primary font-medium hover:underline">
                      See How It Works
                    </Link>
                  </EmergencyBanner>
                  <section>
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div className="flex flex-wrap gap-2 lg:gap-4">
                        {(
                          [
                            ['contacts', 'Trusted Contacts', ContactIcon],
                            ['files', 'Emergency Files', Files01Icon],
                            ['shared', 'Shared with Me', FolderTransferIcon],
                          ] as const
                        ).map(([id, label, icon]) => (
                          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className={tabClass(tab === id)}>
                            <Icon icon={icon} className="w-5 h-5" />
                            {label}
                          </button>
                        ))}
                      </div>
                      {tab !== 'shared' && (
                        <button
                          onClick={() =>
                            tab === 'files'
                              ? setDialog({ kind: 'emergency' })
                              : setPrompt({
                                  title: 'Add Trusted Contact',
                                  icon: UserAdd01Icon,
                                  label: 'Name',
                                  extra: 'Wallet address (optional)',
                                  action: 'Add',
                                  onSubmit: (name, address) => {
                                    if (contacts.some((contact) => contact.name === name)) return setNotice(`${name} is already a contact.`);
                                    setContacts((current) => [...current, { name, address }]);
                                    setNotice(`${name} is now a trusted contact.`);
                                  },
                                })
                          }
                          className="min-h-10 px-5 inline-flex items-center gap-2 rounded-[5px] bg-primary text-white font-medium hover:bg-primary/90 cursor-pointer"
                        >
                          <Icon icon={Add01Icon} className="w-6 h-6" />
                          {tab === 'files' ? 'Add files' : 'Trusted Contact'}
                        </button>
                      )}
                    </div>

                    {tab !== 'contacts' ? (
                      emergencyItems.length ? (
                        <FileList view="list" columns={tab === 'shared' ? COLUMNS.emergency : COLUMNS.emergency.slice(1)} rows={emergencyItems.map(row)} />
                      ) : (
                        <Empty title="File empty!">Files marked for emergencies are listed here.</Empty>
                      )
                    ) : contacts.length ? (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 2xl:gap-8">
                        {contacts.map((contact) => (
                          <li key={contact.name} className="rounded-xl border border-border bg-background lg:bg-card p-6 lg:p-8">
                            <p className="flex items-center gap-5 text-primary-text">
                              <span className="w-10 h-10 shrink-0 rounded-lg flexCenter bg-primary/10 text-primary font-medium">{contact.name[0].toUpperCase()}</span>
                              <span className="truncate">{contact.name}</span>
                            </p>
                            <p className="mt-6 flex items-center gap-2">
                              <span className="flex-1 truncate" title={contact.address || undefined}>
                                {contact.address.length > 14 ? `${contact.address.slice(0, 6)}…${contact.address.slice(-4)}` : contact.address || 'No wallet address yet'}
                              </span>
                              {contact.address && <button
                                aria-label={`Copy address of ${contact.name}`}
                                onClick={() => navigator.clipboard.writeText(contact.address).then(() => setNotice('Address copied.'), () => {})}
                                className="w-9 h-9 -mr-2 flexCenter cursor-pointer"
                              >
                                <Icon icon={Copy01Icon} className="w-5 h-5" />
                              </button>}
                            </p>
                            <p className="mt-3 text-right">
                              <button
                                aria-label={`Remove ${contact.name}`}
                                onClick={() => setContacts((current) => current.filter((other) => other !== contact))}
                                className="min-h-9 text-sm text-destructive hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="rounded-xl border border-dashed border-border bg-background lg:bg-card px-6 py-12 text-center">
                        <img src={favoritesArt} alt="" className="mx-auto w-62 h-62" />
                        <p>Add someone you trust to manage emergency access.</p>
                      </div>
                    )}
                  </section>
                </>
              )}

              {section === 'settings' && <DemoSettings onNotice={setNotice} />}
            </main>
          </div>
          {(section === 'home' || section === 'vault') && <AddButton onUpload={upload} onCreate={createFolder} />}
          <BottomBar<Section> full activeSection={section} onSectionChange={(next) => go(next)} />
        </div>
      </div>

      <div role="status" className="absolute z-40 left-4 right-4 bottom-24 sm:left-auto sm:right-6 lg:bottom-6 flex justify-end pointer-events-none">
        {(adding || toast) && (
          <div className="pointer-events-auto max-sm:w-full sm:w-90 rounded-lg bg-[#1e1e1e] dark:bg-[#2b2b2b] text-white text-sm shadow-xl px-4 py-3">
            <div className="flex items-start gap-4">
              <p className="flex-1 min-w-0 break-words">{adding?.text ?? toast?.text}</p>
              {adding
                ? `${adding.done}%`
                : toast?.undo && (
                    <button
                      onClick={() => {
                        toast.undo?.();
                        setToast(null);
                      }}
                      className="font-medium text-[#5bbcff] cursor-pointer"
                    >
                      Undo
                    </button>
                  )}
            </div>
            {adding && (
              <div className="mt-2.5 h-1 rounded-full bg-white/20 overflow-hidden">
                <div className="h-full bg-primary transition-[width]" style={{ width: `${adding.done}%` }} />
              </div>
            )}
          </div>
        )}
      </div>

      {opened && (
        <FileViewer
          open={{ ...opened, sample: SAMPLES[opened.sample ?? ''] }}
          onDownload={() => void downloadFile(opened)}
          onClose={() => setOpened(null)}
        />
      )}
      {menu && <ActionMenu at={menu} items={actions(menu.item)} onClose={closeMenu} />}
      {panel === 'account' && <ProfileMenu onGo={(next) => go(next)} onExit={() => navigate('/')} onClose={closePanel} />}
      {panel === 'notifications' && (
        <Notifications allRead={allRead} onReadAll={() => setAllRead(true)} onGo={(next) => go(next)} onClose={closePanel} />
      )}
      {prompt && <PromptDialog prompt={prompt} onClose={() => setPrompt(null)} />}
      {dialog?.kind === 'emergency' && (
        <PickDialog
          many
          title="Add emergency files"
          icon={Files01Icon}
          action="Add files"
          empty="All of your files are already marked."
          options={mine.filter((item) => !item.folder && !item.emergency)}
          onSubmit={(ids) => update(ids, { emergency: true }, 'Added to emergency files.')}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'move' && (
        <PickDialog
          title="Move file to..."
          icon={MoveIcon}
          action="Move here"
          empty="There are no folders yet."
          options={[{ id: '', name: 'My Vault', folder: true }, ...folders.map(({ name }) => ({ id: name, name, folder: true }))]}
          onSubmit={([to]) => update([dialog.item.id], { parent: to || undefined }, `Moved ${dialog.item.name} to ${to || 'My Vault'}.`)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'info' && (
        <Dialog title="File info" icon={InformationCircleIcon} onClose={() => setDialog(null)}>
          <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-y-3">
            {(['name', 'type', 'size', 'owner', 'location', 'activity'] as const).map((field) => (
              <div key={field} className="contents">
                <dt className="capitalize">{field}</dt>
                <dd className="text-primary-text break-words">{toRow(dialog.item, items)[field]}</dd>
              </div>
            ))}
          </dl>
        </Dialog>
      )}
    </div>
  );
};
