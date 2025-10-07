import { supabase } from '../lib';

export async function uploadEncryptedFile(
  fileName: string,
  encryptedContent: string
) {
  const blob = new Blob([encryptedContent], { type: 'text/plain' });
  const { data, error } = await supabase.storage
    .from('secure-files')
    .upload(fileName, blob, { upsert: true });

  if (error) throw error;
  return data?.path;
}
