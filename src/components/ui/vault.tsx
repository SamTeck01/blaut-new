import { HugeiconsIcon as Icon, type IconSvgElement } from '@hugeicons/react';
import {
  Add01Icon,
  ArrowDown01Icon,
  FavouriteIcon,
  File01Icon,
  LayoutGridIcon,
  ListViewIcon,
  MoreVerticalCircle01Icon,
  Sorting01Icon,
  Tick01Icon,
  Upload01Icon,
} from '@hugeicons/core-free-icons';
import { useEffect, useRef, useState } from 'react';
import docIcon from '../../assets/img/file-types/doc.svg';
import excelIcon from '../../assets/img/file-types/excel.svg';
import folderIcon from '../../assets/img/file-types/folder.svg';
import imageIcon from '../../assets/img/file-types/image.svg';
import pdfIcon from '../../assets/img/file-types/pdf.svg';
import pptIcon from '../../assets/img/file-types/ppt.svg';
import videoIcon from '../../assets/img/file-types/video.svg';
import zipIcon from '../../assets/img/file-types/zip.svg';

/** Building blocks from the Blault Figma file, shared by the wallet app and the demo. */

const FILE_TYPES: { label: string; plural: string; icon: string; extensions: string[] }[] = [
  { label: 'DOCS', plural: 'Documents', icon: docIcon, extensions: ['doc', 'docx', 'txt'] },
  { label: 'XLS', plural: 'Excel', icon: excelIcon, extensions: ['xls', 'xlsx', 'csv'] },
  { label: 'PDF', plural: 'PDFs', icon: pdfIcon, extensions: ['pdf'] },
  { label: 'PPTX', plural: 'PPTX', icon: pptIcon, extensions: ['ppt', 'pptx'] },
  { label: 'Photo', plural: 'Photos', icon: imageIcon, extensions: ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'] },
  { label: 'Video', plural: 'Videos', icon: videoIcon, extensions: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'] },
  { label: 'ZIP', plural: 'Archives (zip)', icon: zipIcon, extensions: ['zip', 'rar', '7z'] },
];
const extension = (name: string) => (name.includes('.') ? name.split('.').pop()!.toLowerCase() : '');
const typeOf = (name: string) => FILE_TYPES.find((type) => type.extensions.includes(extension(name)));

export const fileTypeLabel = (name: string) => typeOf(name)?.label ?? (extension(name).slice(0, 5).toUpperCase() || 'File');

export const TypeIcon: React.FC<{ name: string; folder?: boolean; className?: string }> = ({
  name,
  folder,
  className = 'w-6 h-6',
}) => {
  const src = folder ? folderIcon : typeOf(name)?.icon;
  return src ? (
    <img src={src} alt="" className={`${className} shrink-0`} />
  ) : (
    <Icon icon={File01Icon} className={`${className} shrink-0 text-primary`} />
  );
};

export const ActionTile: React.FC<{ kind: 'upload' | 'create'; label: string; onClick: () => void }> = ({ kind, label, onClick }) => (
  <button
    onClick={onClick}
    className={`h-20 min-w-0 px-4 rounded-xl flex flex-col items-center justify-center gap-1.5 font-medium cursor-pointer transition-colors ${
      kind === 'upload' ? 'bg-primary text-white hover:bg-primary/90' : 'bg-primary/10 text-primary hover:bg-primary/20'
    }`}
  >
    <Icon icon={kind === 'upload' ? Upload01Icon : Add01Icon} className="w-6 h-6 shrink-0" />
    <span className="max-w-full truncate">{label}</span>
  </button>
);

export const StatTile: React.FC<{ value: number; label: string; icon: IconSvgElement }> = ({ value, label, icon }) => (
  <div className="h-20 px-4 rounded-xl border border-dashed border-border flex items-center justify-between gap-2">
    <div className="min-w-0">
      <p className="text-xl leading-7 text-primary-text">{value}</p>
      <p className="text-sm leading-4.5">{label}</p>
    </div>
    <Icon icon={icon} className="w-6 h-6 shrink-0" />
  </div>
);

export type ViewMode = 'list' | 'grid';

export const ViewToggle: React.FC<{ value: ViewMode; onChange: (mode: ViewMode) => void }> = ({ value, onChange }) => (
  <div className="flex gap-1.5 lg:gap-2.5 shrink-0">
    {(['list', 'grid'] as const).map((mode) => (
      <button
        key={mode}
        aria-label={mode === 'list' ? 'List view' : 'Grid view'}
        aria-pressed={value === mode}
        onClick={() => onChange(mode)}
        className={`w-10 h-9 lg:h-10 flexCenter cursor-pointer transition-colors lg:rounded-[5px] ${
          mode === 'list' ? 'rounded-l-full' : 'rounded-r-full'
        } ${value === mode ? 'bg-primary/10 lg:bg-card' : 'bg-background max-lg:border border-primary/10 lg:hover:bg-card'}`}
      >
        <Icon icon={mode === 'list' ? ListViewIcon : LayoutGridIcon} className="w-4.5 h-4.5 lg:w-6 lg:h-6" />
      </button>
    ))}
  </div>
);

export const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="flex items-center gap-3 min-w-0 text-base max-lg:text-primary-text lg:text-lg">
    <Icon icon={ArrowDown01Icon} className="hidden lg:block w-6 h-6 shrink-0" />
    <span className="truncate">{children}</span>
  </h2>
);

const MenuButton: React.FC<{ label: string; onClick: (event: React.MouseEvent) => void }> = ({ label, onClick }) => (
  <button
    aria-label={`Actions for ${label}`}
    onClick={(event) => {
      event.stopPropagation();
      onClick(event);
    }}
    className="w-11 h-11 -mr-2.5 shrink-0 flexCenter rounded-lg hover:bg-primary/10 text-primary-text cursor-pointer"
  >
    <Icon icon={MoreVerticalCircle01Icon} className="w-5 h-5 lg:w-6 lg:h-6" />
  </button>
);

export const FolderCard: React.FC<{
  name: string;
  note: string;
  onOpen: () => void;
  onMenu?: (event: React.MouseEvent) => void;
}> = ({ name, note, onOpen, onMenu }) => (
  <div className="relative mt-3.5 h-16 bg-card rounded-xl rounded-tl-none flex items-center gap-1 pr-4">
    <span
      aria-hidden
      className="absolute bottom-full left-0 h-3.5 w-17 bg-card rounded-tl-xl [clip-path:polygon(0_0,68%_0,100%_100%,0_100%)]"
    />
    <button onClick={onOpen} className="flex-1 min-w-0 flex items-center gap-3 2xl:gap-5 pl-4 2xl:pl-6 text-left cursor-pointer">
      <TypeIcon name={name} folder className="w-7 h-7" />
      <span className="min-w-0">
        <span className="block truncate text-primary-text">{name}</span>
        <span className="block truncate text-xs">{note}</span>
      </span>
    </button>
    {onMenu && <MenuButton label={name} onClick={onMenu} />}
  </div>
);

export interface FileRow {
  id: string;
  name: string;
  folder?: boolean;
  owner: string;
  avatar?: string;
  /** What happened last, for example "Opened • 12:30 PM". */
  activity?: string;
  location?: string;
  date: string;
  type: string;
  size: string;
  /** Raw values used for sorting. */
  bytes?: number;
  time?: number;
  favorite?: boolean;
  /** Short extra line, such as who the file is shared with. */
  note?: string;
  /** Picture shown in the grid instead of the file type icon. */
  thumb?: string;
  onOpen?: () => void;
  onMenu?: (event: React.MouseEvent) => void;
}

/** Opens a row from anywhere on it, except its own buttons and checkbox. */
const openFromRow = (row: FileRow) => (event: React.MouseEvent) => {
  if (!(event.target as Element).closest('button, input')) row.onOpen?.();
};

interface Column {
  label: string;
  field: 'owner' | 'activity' | 'location' | 'date' | 'type' | 'size';
  /** Share of the table width, from the design. */
  width: number;
  /** Shown on narrower screens too. */
  always?: boolean;
}
const SIZE: Column = { label: 'Size', field: 'size', width: 102, always: true };

export const COLUMNS = {
  recent: [
    { label: 'Owner', field: 'owner', width: 182 },
    { label: 'Activity', field: 'activity', width: 222, always: true },
    { label: 'Location', field: 'location', width: 182 },
    SIZE,
  ],
  vault: [
    { label: 'Owner', field: 'owner', width: 152 },
    { label: 'Last Modified', field: 'date', width: 166, always: true },
    { label: 'Type', field: 'type', width: 136 },
    SIZE,
  ],
  shared: [
    { label: 'Shared by', field: 'owner', width: 182 },
    { label: 'Date', field: 'date', width: 144, always: true },
    { label: 'Type', field: 'type', width: 136 },
    SIZE,
  ],
  emergency: [
    { label: 'From', field: 'owner', width: 196 },
    { label: 'Date added', field: 'date', width: 186, always: true },
    SIZE,
  ],
  trash: [
    { label: 'Original Location', field: 'location', width: 182 },
    { label: 'Date Deleted', field: 'date', width: 166, always: true },
    SIZE,
  ],
} satisfies Record<string, Column[]>;

export interface Selection {
  ids: string[];
  onChange: (ids: string[]) => void;
}

const Check: React.FC<{ label: string; checked: boolean; onChange: () => void }> = ({ label, checked, onChange }) => (
  <input
    type="checkbox"
    aria-label={label}
    checked={checked}
    onChange={onChange}
    className="w-5 h-5 shrink-0 rounded accent-primary cursor-pointer"
  />
);

const Heart: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`shrink-0 text-primary/25 ${className}`} title="Favorite">
    <Icon icon={FavouriteIcon} className="w-4 h-4 lg:w-5 lg:h-5 [&_path]:fill-current" />
    <span className="sr-only">Favorite</span>
  </span>
);

const Name: React.FC<{ row: FileRow; wrap?: boolean }> = ({ row, wrap }) => (
  <>
    {row.onOpen ? (
      <button onClick={row.onOpen} className={`${wrap ? 'line-clamp-3 break-words leading-5' : 'truncate'} text-left hover:text-primary cursor-pointer min-h-6`}>
        {row.name}
      </button>
    ) : (
      <span className={wrap ? 'line-clamp-3 break-words leading-5' : 'truncate'}>{row.name}</span>
    )}
    {row.favorite && !wrap && <Heart />}
  </>
);

const FileGrid: React.FC<{ rows: FileRow[] }> = ({ rows }) => (
  <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-4 2xl:gap-8">
    {rows.map((row) => (
      <li key={row.id} className="min-w-0">
        <div className="bg-background lg:bg-card rounded-xl rounded-bl-none p-2.5 lg:p-4 pb-0! relative">
          <div className={`h-21 lg:h-28 relative rounded-[5px] bg-card lg:bg-background flexCenter overflow-hidden ${row.onOpen ? 'cursor-pointer' : ''}`} onClick={openFromRow(row)}>
            {row.favorite && <Heart className="absolute top-2 right-2" />}
            {row.thumb ? (
              <img src={row.thumb} alt="" className="w-full h-full object-cover" />
            ) : (
              <TypeIcon name={row.name} folder={row.folder} className="w-9 h-9 lg:w-11 lg:h-11" />
            )}
          </div>
          <div className="flex items-center gap-1.5 text-sm lg:text-base text-primary-text min-h-11 lg:min-h-13">
            <span className="flex-1 min-w-0 flex items-center gap-1.5">
              <Name row={row} wrap />
            </span>
            {row.onMenu && <MenuButton label={row.name} onClick={row.onMenu} />}
          </div>
        </div>
        <p className="w-4/5 bg-background lg:bg-card rounded-bl-xl px-2.5 lg:px-4.5 pb-2.5 lg:pb-4 text-[11px] sm:text-xs 2xl:text-sm truncate [clip-path:polygon(0_0,100%_0,84%_100%,0_100%)]">
          {row.type}
          {!row.folder && ` • ${row.size}`}
        </p>
      </li>
    ))}
  </ul>
);

export const FileList: React.FC<{ rows: FileRow[]; view: ViewMode; columns?: Column[]; selection?: Selection }> = ({
  rows,
  view,
  columns = COLUMNS.vault,
  selection,
}) => {
  if (view === 'grid') return <FileGrid rows={rows} />;

  const used = columns.reduce((sum, column) => sum + column.width, 0);
  const template = {
    // Each column is at least as wide as its heading.
    '--wide': `minmax(0,${1160 - used}fr) ${columns.map((c) => `minmax(${Math.max(4.5, c.label.length * 0.55 + 0.5)}rem,${c.width}fr)`).join(' ')} 4rem`,
    '--narrow': `minmax(0,1fr) ${columns.filter((c) => c.always).map((c) => (c.field === 'size' ? '5rem' : '10rem')).join(' ')} 4rem`,
  } as React.CSSProperties;
  const line = 'grid grid-cols-[minmax(0,1fr)_2.5rem] md:grid-cols-(--narrow) xl:grid-cols-(--wide) items-center gap-x-4 px-4 sm:px-6 lg:px-8 border-b border-border';
  const cell = (column: Column) => `${column.always ? 'hidden md:flex' : 'hidden xl:flex'} items-center gap-2.5 min-w-0`;
  const all = !!selection && rows.length > 0 && rows.every((row) => selection.ids.includes(row.id));

  return (
    <div role="table" style={template} className="-mx-4 sm:-mx-6 lg:mx-0 lg:rounded-xl lg:bg-card overflow-hidden">
      <div role="row" className={`${line} hidden md:grid text-sm min-h-12 font-medium`}>
        <span role="columnheader" className="flex items-center gap-8">
          {selection && <Check label="Select all" checked={all} onChange={() => selection.onChange(all ? [] : rows.map((r) => r.id))} />}
          Name
        </span>
        {columns.map((column) => (
          <span role="columnheader" key={column.label} className={cell(column)}>
            <span className="truncate">{column.label}</span>
          </span>
        ))}
        <span role="columnheader">{rows.some((row) => row.onMenu) && 'Action'}</span>
      </div>
      {rows.map((row) => {
        const selected = !!selection?.ids.includes(row.id);
        return (
          <div
            role="row"
            key={row.id}
            onClick={openFromRow(row)}
            className={`${line} ${row.onOpen ? 'cursor-pointer hover:bg-primary/5' : ''} last:border-0 min-h-16 lg:min-h-14 text-sm text-primary-text ${selected ? 'bg-primary/10' : ''}`}
          >
            <div role="cell" className="flex items-center gap-3 lg:gap-2.5 min-w-0">
              {selection && (
                <span className="hidden md:flex mr-5.5">
                  <Check
                    label={`Select ${row.name}`}
                    checked={selected}
                    onChange={() =>
                      selection.onChange(selected ? selection.ids.filter((id) => id !== row.id) : [...selection.ids, row.id])
                    }
                  />
                </span>
              )}
              <span className="max-lg:bg-background max-lg:p-1.5 max-lg:rounded shrink-0">
                <TypeIcon name={row.name} folder={row.folder} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <Name row={row} />
                </div>
                <p className="md:hidden text-[11px] text-foreground truncate">
                  {row.folder ? row.type : row.size} • {row.date}
                </p>
                {row.note && <p className="text-xs text-foreground truncate">{row.note}</p>}
              </div>
            </div>
            {columns.map((column) => (
              <span role="cell" key={column.label} className={cell(column)}>
                {column.field === 'owner' && row.avatar && <img src={row.avatar} alt="" className="w-6 h-6 rounded-full shrink-0" />}
                <span className="truncate">{row[column.field]}</span>
              </span>
            ))}
            <span role="cell">{row.onMenu && <MenuButton label={row.name} onClick={row.onMenu} />}</span>
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Sort and type menus ---------- */

const SORTS = { name: 'Name', time: 'Modified', bytes: 'File size' } as const;
type SortKey = keyof typeof SORTS;

const MenuItem: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    role="menuitemradio"
    aria-checked={active}
    onClick={onClick}
    className="w-full min-h-10 px-5 flex items-center gap-3 text-sm text-left text-primary-text hover:bg-primary/10 cursor-pointer"
  >
    {children}
  </button>
);

const Pill: React.FC<{ label: string; icon?: IconSvgElement; children: (close: () => void) => React.ReactNode }> = ({
  label,
  icon,
  children,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="min-h-11 px-3 lg:px-4 flex items-center gap-2 lg:gap-3 rounded-lg border border-border bg-background text-primary-text whitespace-nowrap cursor-pointer"
      >
        {icon && <Icon icon={icon} className="w-5 h-5" />}
        {label}
        <Icon icon={ArrowDown01Icon} className="w-5 h-5" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-full mt-2 z-30 w-52 py-2.5 rounded-xl border border-border bg-popover shadow-lg">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
};

/** Sorting and type filtering for any list of rows, with the menus that control it. */
export const useFileFilter = (rows: FileRow[]) => {
  const [sort, setSort] = useState<SortKey>('time');
  const [ascending, setAscending] = useState(false);
  const [type, setType] = useState('');

  const visible = rows
    .filter((row) => !type || (type === 'Folders' ? row.folder : !row.folder && typeOf(row.name)?.plural === type))
    .sort((a, b) => {
      const order = sort === 'name' ? a.name.localeCompare(b.name) : (a[sort] ?? 0) - (b[sort] ?? 0);
      return ascending ? order : -order;
    });

  const tick = (on: boolean) => <Icon icon={Tick01Icon} className={`w-5 h-5 text-primary ${on ? '' : 'invisible'}`} />;
  const controls = (
    <div className="flex gap-2.5 lg:gap-4">
      <Pill label="Sort" icon={Sorting01Icon}>
        {() => (
          <>
            {(Object.keys(SORTS) as SortKey[]).map((key) => (
              <MenuItem key={key} active={sort === key} onClick={() => setSort(key)}>
                {tick(sort === key)}
                {SORTS[key]}
              </MenuItem>
            ))}
            <hr className="my-2.5" />
            {[true, false].map((value) => (
              <MenuItem key={String(value)} active={ascending === value} onClick={() => setAscending(value)}>
                {tick(ascending === value)}
                {value ? 'Ascending' : 'Descending'}
              </MenuItem>
            ))}
          </>
        )}
      </Pill>
      <Pill label={type || 'Type'}>
        {(close) =>
          ['Folders', ...FILE_TYPES.map((t) => t.plural)].map((plural) => (
            <MenuItem
              key={plural}
              active={type === plural}
              onClick={() => {
                setType(type === plural ? '' : plural);
                close();
              }}
            >
              <TypeIcon
                name={`x.${FILE_TYPES.find((t) => t.plural === plural)?.extensions[0]}`}
                folder={plural === 'Folders'}
                className="w-5 h-5"
              />
              <span className="flex-1">{plural}</span>
              {type === plural && tick(true)}
            </MenuItem>
          ))
        }
      </Pill>
    </div>
  );
  return { visible, controls };
};

/** Phone and tablet add button, above the bottom bar. */
export const AddButton: React.FC<{ onUpload: () => void; onCreate: () => void }> = ({ onUpload, onCreate }) => {
  const [open, setOpen] = useState(false);
  const pick = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  return (
    <div className="sm:hidden fixed right-6 bottom-26 z-30 flex flex-col items-end gap-3">
      {open && (
        <div className="rounded-xl border border-border bg-popover shadow-lg p-1.5 text-primary-text">
          <button onClick={pick(onUpload)} className="flex items-center gap-3 w-full min-h-11 px-4 rounded-lg hover:bg-primary/10">
            <Icon icon={Upload01Icon} className="w-5 h-5" /> Upload file
          </button>
          <button onClick={pick(onCreate)} className="flex items-center gap-3 w-full min-h-11 px-4 rounded-lg hover:bg-primary/10">
            <Icon icon={Add01Icon} className="w-5 h-5" /> New folder
          </button>
        </div>
      )}
      <button
        aria-label="Add"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-15 h-15 rounded-full flexCenter text-primary bg-[#dfedf8] dark:bg-[#162733]"
      >
        <Icon icon={Add01Icon} className={`w-7.5 h-7.5 transition-transform ${open ? 'rotate-45' : ''}`} />
      </button>
    </div>
  );
};
