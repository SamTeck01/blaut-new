import avatar from '../../assets/img/avatar.webp';
import { fileTypeLabel, type FileRow } from '../ui/vault';

/** Made-up content. The demo keeps it in memory only. */

export interface DemoItem {
  id: string;
  name: string;
  folder?: boolean;
  /** Name of the folder it is in. */
  parent?: string;
  size: number;
  /** Days ago. */
  age: number;
  activity: string;
  /** Set when someone else shared it. */
  from?: string;
  favorite?: boolean;
  emergency?: boolean;
  trashed?: boolean;
  sharedWith?: string[];
  /** A file picked by the visitor. It never leaves the browser. */
  file?: File;
}

export const ACCOUNT = { name: 'Demo user', email: 'demo@example.com', address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e', avatar };

const KB = 1024;
const MB = KB * KB;
const item = (name: string, size: number, age: number, extra: Partial<DemoItem> = {}): DemoItem => ({
  id: name,
  name,
  size,
  age,
  activity: 'Modified',
  ...extra,
});

export const demoItems: DemoItem[] = [
  item('Medical summary.pdf', 2.3 * MB, 0, { parent: 'Medical', emergency: true, favorite: true, activity: 'Opened' }),
  item('Passport scan.jpg', 1.1 * MB, 1, { emergency: true, activity: 'Created' }),
  item('Medical', 2.3 * MB, 2, { folder: true, favorite: true, activity: 'Opened' }),
  item('House lease.docx', 512 * KB, 3, { parent: 'Property' }),
  item('Estate plan.pptx', 3.2 * MB, 7, { parent: 'Family', activity: 'Created' }),
  item('Property', 18.5 * MB, 9, { folder: true }),
  item('Home inventory.mp4', 18 * MB, 14, { parent: 'Property', activity: 'Created' }),
  item('Yearly budget.xlsx', 109 * KB, 20, { parent: 'Family' }),
  item('Family', 3.3 * MB, 24, { folder: true }),
  item('School records.zip', 4.6 * MB, 31, { parent: 'Education', activity: 'Created' }),
  item('Education', 4.6 * MB, 40, { folder: true }),
  item('Insurance policy.pdf', 1 * MB, 2, { from: '0xAbc…9dE', activity: 'Opened', emergency: true }),
  item('Clinic visit.jpg', 717 * KB, 5, { from: '0x9BC…41a' }),
  item('Land agreement.docx', 256 * KB, 12, { from: '0xAbc…9dE' }),
  item('Old warranty.pdf', 334 * KB, 60, { trashed: true }),
];

export const demoContacts = [
  { name: 'Ada (sister)', address: '0x8ba1f109551bD432803012645Ac136ddd64DBA72' },
  { name: 'Dr. Bello', address: '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed' },
];

export interface Space {
  id: string;
  name: string;
  body: string;
  columns: { name: string; files: string[] }[];
}

export const demoSpaces: Space[] = [
  {
    id: 'family',
    name: 'Family records',
    body: 'Encrypted shared workspace for household papers',
    columns: [
      { name: 'General', files: ['Birth certificates.pdf', 'Family photo.jpg'] },
      { name: 'Property', files: ['Survey plan.pdf'] },
      { name: 'To review', files: [] },
    ],
  },
  {
    id: 'clinic',
    name: 'Clinic visits',
    body: 'Encrypted shared workspace for secure collaboration',
    columns: [{ name: 'Reports', files: ['Blood test.pdf', 'Prescription.docx'] }],
  },
];

export const formatSize = (bytes: number) =>
  bytes < KB ? `${bytes} B` : bytes < MB ? `${Math.round(bytes / KB)} KB` : `${(bytes / MB).toFixed(1)} MB`;

const DAY = 86_400_000;
export const toRow = (entry: DemoItem): FileRow => {
  const time = Date.now() - entry.age * DAY;
  const date = new Date(time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return {
    id: entry.id,
    name: entry.name,
    folder: entry.folder,
    owner: entry.from ?? 'Me',
    avatar: entry.from ? undefined : avatar,
    activity: `${entry.activity} • ${date}`,
    location: entry.from ? 'Shared with Me' : (entry.parent ?? 'My Vault'),
    date,
    type: entry.folder ? 'Folder' : fileTypeLabel(entry.name),
    size: formatSize(entry.size),
    bytes: entry.size,
    time,
    favorite: entry.favorite,
    note: entry.sharedWith?.length ? `Shared with ${entry.sharedWith.join(', ')}` : undefined,
  };
};
