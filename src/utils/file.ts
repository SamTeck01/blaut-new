import { supabase } from '../lib';
import { EncryptedFileData, FileMetadata } from '../lib/crypto';

export interface DatabaseFile {
  id: string;
  uploader_address: string;
  file_name: string;
  file_path: string;
  file_size: number;
  file_type: string;
  contract_file_id: number | null;
  file_hash: string;
  folder_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface DatabaseFileAccess {
  id: string;
  file_id: string;
  wallet_address: string;
  encrypted_key: string;
  granted_by: string;
  created_at: string;
}

export interface FileWithAccess extends DatabaseFile {
  shared_with: Array<{
    wallet_address: string;
    granted_by: string;
    granted_at: string;
  }>;
  access_type?: 'owner' | 'shared';
  encrypted_key?: string;
}

export async function uploadEncryptedFileToStorage(
  encryptedData: EncryptedFileData
): Promise<string> {
  try {
    // Create unique filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${timestamp}-${encryptedData.metadata.id}-${encryptedData.metadata.name}`;
    
    // Convert encrypted content to blob
    const blob = new Blob([encryptedData.encryptedContent], { type: 'application/octet-stream' });
    
    const { data, error } = await supabase.storage
      .from('secure-files')
      .upload(fileName, blob, { 
        upsert: false,
        contentType: 'application/octet-stream'
      });

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }
    
    return data.path;
  } catch (error) {
    throw new Error(`Failed to upload encrypted file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function saveFileMetadata(
  metadata: FileMetadata,
  filePath: string,
  uploaderAddress: string,
  contractFileId?: number,
  folderId?: string | null
): Promise<string> {
  try {
    const { data, error } = await supabase
      .from('files')
      .insert({
        uploader_address: uploaderAddress,
        file_name: metadata.name,
        file_path: filePath,
        file_size: metadata.size,
        file_type: metadata.type,
        contract_file_id: contractFileId,
        file_hash: metadata.hash,
        folder_id: folderId
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(`Database insert failed: ${error.message}`);
    }

    return data.id;
  } catch (error) {
    throw new Error(`Failed to save file metadata: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function saveFileAccess(
  fileId: string,
  walletAddress: string,
  encryptedKey: string,
  grantedBy: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('file_access')
      .upsert({
        file_id: fileId,
        wallet_address: walletAddress,
        encrypted_key: encryptedKey,
        granted_by: grantedBy
      });

    if (error) {
      throw new Error(`Failed to save file access: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to save file access: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getAccessibleFiles(walletAddress: string): Promise<FileWithAccess[]> {
  try {
    const { data, error } = await supabase
      .rpc('get_accessible_files', { wallet_addr: walletAddress });

    if (error) {
      throw new Error(`Failed to get accessible files: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    throw new Error(`Failed to get accessible files: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getFileWithAccess(fileId: string): Promise<FileWithAccess | null> {
  try {
    const { data, error } = await supabase
      .from('file_with_access')
      .select('*')
      .eq('id', fileId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; 
      }
      throw new Error(`Failed to get file: ${error.message}`);
    }

    return data;
  } catch (error) {
    throw new Error(`Failed to get file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}


export async function downloadEncryptedFile(filePath: string): Promise<string> {
  try {
    const { data, error } = await supabase.storage
      .from('secure-files')
      .download(filePath);

    if (error) {
      throw new Error(`Download failed: ${error.message}`);
    }

    if (!data) {
      throw new Error('No file data received');
    }

    // Convert blob to text (encrypted content)
    const encryptedContent = await data.text();
    return encryptedContent;
  } catch (error) {
    throw new Error(`Failed to download encrypted file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getEncryptedKeyForUser(
  fileId: string, 
  walletAddress: string
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('file_access')
      .select('encrypted_key')
      .eq('file_id', fileId)
      .eq('wallet_address', walletAddress)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // Access not found
      }
      throw new Error(`Failed to get encrypted key: ${error.message}`);
    }

    return data.encrypted_key;
  } catch (error) {
    throw new Error(`Failed to get encrypted key: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function deleteFile(fileId: string): Promise<void> {
  try {
    const { data: fileData, error: fileError } = await supabase
      .from('files')
      .select('file_path')
      .eq('id', fileId)
      .single();

    if (fileError) {
      throw new Error(`Failed to get file path: ${fileError.message}`);
    }

    const { error: storageError } = await supabase.storage
      .from('secure-files')
      .remove([fileData.file_path]);

    if (storageError) {
      throw new Error(`Failed to delete from storage: ${storageError.message}`);
    }

    const { error: dbError } = await supabase
      .from('files')
      .delete()
      .eq('id', fileId);

    if (dbError) {
      throw new Error(`Failed to delete from database: ${dbError.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to delete file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function grantFileAccess(
  fileId: string,
  newUserAddress: string,
  encryptedKey: string,
  grantedBy: string
): Promise<void> {
  try {
    await saveFileAccess(fileId, newUserAddress, encryptedKey, grantedBy);
  } catch (error) {
    throw new Error(`Failed to grant file access: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function revokeFileAccess(fileId: string, userAddress: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('file_access')
      .delete()
      .eq('file_id', fileId)
      .eq('wallet_address', userAddress);

    if (error) {
      throw new Error(`Failed to revoke access: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to revoke file access: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function renameFile(
  fileId: string,
  newName: string,
  walletAddress: string
): Promise<void> {
  try {
    // First check if user has access to this file
    const { data: accessData, error: accessError } = await supabase
      .from('file_access')
      .select('*')
      .eq('file_id', fileId)
      .eq('wallet_address', walletAddress)
      .single();

    if (accessError && accessError.code !== 'PGRST116') {
      throw new Error(`Failed to verify access: ${accessError.message}`);
    }

    // Also check if user is the owner
    const { data: fileData, error: fileError } = await supabase
      .from('files')
      .select('uploader_address')
      .eq('id', fileId)
      .single();

    if (fileError) {
      throw new Error(`File not found: ${fileError.message}`);
    }

    // User must be owner or have access
    if (fileData.uploader_address !== walletAddress && !accessData) {
      throw new Error('You do not have permission to rename this file');
    }

    // Update the file name
    const { error: updateError } = await supabase
      .from('files')
      .update({ 
        file_name: newName,
        updated_at: new Date().toISOString()
      })
      .eq('id', fileId);

    if (updateError) {
      throw new Error(`Failed to rename file: ${updateError.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to rename file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function updateFileContractId(
  fileId: string,
  contractFileId: number
): Promise<void> {
  try {
    const { error } = await supabase
      .from('files')
      .update({ 
        contract_file_id: contractFileId,
        updated_at: new Date().toISOString()
      })
      .eq('id', fileId);

    if (error) {
      throw new Error(`Failed to update contract file ID: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to update contract file ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
