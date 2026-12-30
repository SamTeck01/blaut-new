export interface DemoFile {
  id: string;
  name: string;
  size: number;
  added: string;
  emergency: boolean;
  sharedWith: string[];
}

export const demoFiles: DemoFile[] = [
  { id: '1', name: 'Medical summary.pdf', size: 2_457_600, added: '2 days ago', emergency: true, sharedWith: [] },
  { id: '2', name: 'Passport scan.jpg', size: 1_153_434, added: '5 days ago', emergency: true, sharedWith: [] },
  { id: '3', name: 'House lease.docx', size: 524_288, added: '1 week ago', emergency: false, sharedWith: ['Ada (sister)'] },
];

export const demoSharedFiles = [
  { id: 's1', name: 'Insurance policy.pdf', size: 1_048_576, from: 'Ada (sister)' },
];

export const demoContacts = ['Ada (sister)', 'Dr. Bello'];

export const formatSize = (bytes: number) =>
  bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 * 1024
      ? `${Math.round(bytes / 1024)} KB`
      : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
