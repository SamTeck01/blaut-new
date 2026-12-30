import avatar from '../../assets/img/avatar.webp';
import { fileTypeLabel, type FileRow } from '../ui/vault';
import { SAMPLES } from './samples';

/** Made-up content. Changes stay in the visitor's browser tab. */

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
  /** Opened during this visit, which does not change when it was modified. */
  seen?: boolean;
  /** Which sample to show. Kept when the file is renamed. */
  sample?: string;
  /** Set when someone else shared it. */
  from?: string;
  favorite?: boolean;
  emergency?: boolean;
  trashed?: boolean;
  sharedWith?: string[];
  /** A file picked by the visitor. It never leaves the browser. */
  file?: File;
}

export const ACCOUNT = { name: 'Tobi Martins', email: 'tobi@example.com', address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e', avatar };

const KB = 1024;
const MB = KB * KB;
const item = (name: string, size: number, age: number, extra: Partial<DemoItem> = {}): DemoItem => ({
  id: name,
  sample: name,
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
  item('Will and testament.pdf', 188 * KB, 16, { parent: 'Family', emergency: true }),
  item('Yearly budget.xlsx', 109 * KB, 20, { parent: 'Family' }),
  item('Family', 3.3 * MB, 24, { folder: true }),
  item('Tax return 2025.pdf', 264 * KB, 26, { parent: 'Family', activity: 'Created' }),
  item('Vaccination card.jpg', 840 * KB, 28, { parent: 'Medical' }),
  item('School records.zip', 4.6 * MB, 31, { parent: 'Education', activity: 'Created' }),
  item('Degree certificate.pdf', 1.4 * MB, 38, { parent: 'Education' }),
  item('Education', 4.6 * MB, 40, { folder: true }),
  item('Insurance policy.pdf', 1 * MB, 2, { from: 'Ada Martins', activity: 'Opened', emergency: true }),
  item('Clinic visit.jpg', 717 * KB, 5, { from: 'Dr. Bello' }),
  item('Land agreement.docx', 256 * KB, 12, { from: 'Ada Martins' }),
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
/** Pass all the items to get the real size of a folder. */
export const toRow = (entry: DemoItem, all: DemoItem[] = []): FileRow => {
  const size = entry.folder ? all.reduce((sum, other) => sum + (other.parent === entry.name && !other.trashed ? other.size : 0), 0) : entry.size;
  const sample = SAMPLES[entry.sample ?? ''];
  const time = Date.now() - entry.age * DAY;
  const date = entry.age < 1 ? 'Today' : entry.age < 2 ? 'Yesterday' : new Date(time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return {
    id: entry.id,
    name: entry.name,
    folder: entry.folder,
    owner: entry.from ?? 'Me',
    avatar: entry.from ? undefined : avatar,
    activity: entry.seen ? 'Opened • Today' : `${entry.activity} • ${date}`,
    location: entry.from ? 'Shared with Me' : (entry.parent ?? 'My Vault'),
    date,
    type: entry.folder ? 'Folder' : fileTypeLabel(entry.name),
    size: formatSize(size),
    bytes: size,
    thumb: sample?.kind === 'image' ? sample.src : undefined,
    time,
    favorite: entry.favorite,
    note: entry.sharedWith?.length ? `Shared with ${entry.sharedWith.join(', ')}` : undefined,
  };
};
