import { supabase } from '../lib';

export interface DatabaseFolder {
  id: string;
  name: string;
  parent_folder_id: string | null;
  creator_address: string;
  created_at: string;
  updated_at: string;
}

export interface FolderAccess {
  id: string;
  folder_id: string;
  wallet_address: string;
  granted_by: string;
  permission: 'read' | 'write' | 'admin';
  created_at: string;
}

export interface FolderWithAccess extends DatabaseFolder {
  access_type?: 'owner' | 'shared';
  permission?: string;
  folder_path?: string;
}

// Create a new folder
export async function createFolder(
  name: string,
  creatorAddress: string,
  parentFolderId?: string | null
): Promise<string> {
  try {
    const { data, error } = await supabase
      .from('folders')
      .insert({
        name: name.trim(),
        parent_folder_id: parentFolderId,
        creator_address: creatorAddress
      })
      .select('id')
      .single();

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        throw new Error('A folder with this name already exists in this location');
      }
      throw new Error(`Failed to create folder: ${error.message}`);
    }

    return data.id;
  } catch (error) {
    throw new Error(`Failed to create folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Get accessible folders for a wallet
export async function getAccessibleFolders(walletAddress: string): Promise<FolderWithAccess[]> {
  try {
    const { data, error } = await supabase
      .rpc('get_accessible_folders', { wallet_addr: walletAddress });

    if (error) {
      throw new Error(`Failed to get accessible folders: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    throw new Error(`Failed to get accessible folders: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Get files in a specific folder
export async function getFilesInFolder(folderId: string, walletAddress: string): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .rpc('get_files_in_folder', { 
        folder_uuid: folderId, 
        wallet_addr: walletAddress 
      });

    if (error) {
      throw new Error(`Failed to get files in folder: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    throw new Error(`Failed to get files in folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Get subfolders of a parent folder
export async function getSubfolders(
  parentFolderId: string | null, 
  walletAddress: string
): Promise<FolderWithAccess[]> {
  try {
    const allFolders = await getAccessibleFolders(walletAddress);
    return allFolders.filter(folder => folder.parent_folder_id === parentFolderId);
  } catch (error) {
    throw new Error(`Failed to get subfolders: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Rename a folder
export async function renameFolder(
  folderId: string,
  newName: string,
  walletAddress: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('folders')
      .update({ name: newName.trim() })
      .eq('id', folderId)
      .eq('creator_address', walletAddress);

    if (error) {
      if (error.code === '23505') {
        throw new Error('A folder with this name already exists in this location');
      }
      throw new Error(`Failed to rename folder: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to rename folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Delete a folder (and all its contents)
export async function deleteFolder(folderId: string, walletAddress: string): Promise<void> {
  try {
    // First check if user owns the folder
    const { error: folderError } = await supabase
      .from('folders')
      .select('id')
      .eq('id', folderId)
      .eq('creator_address', walletAddress)
      .single();

    if (folderError) {
      throw new Error('Folder not found or you do not have permission to delete it');
    }

    // Delete the folder (CASCADE will handle subfolders and files)
    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', folderId)
      .eq('creator_address', walletAddress);

    if (error) {
      throw new Error(`Failed to delete folder: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to delete folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Share folder with another wallet address
export async function shareFolderWithUser(
  folderId: string,
  targetWalletAddress: string,
  permission: 'read' | 'write' | 'admin',
  grantedBy: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('folder_access')
      .upsert({
        folder_id: folderId,
        wallet_address: targetWalletAddress,
        permission,
        granted_by: grantedBy
      });

    if (error) {
      throw new Error(`Failed to share folder: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to share folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Revoke folder access
export async function revokeFolderAccess(
  folderId: string, 
  userAddress: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('folder_access')
      .delete()
      .eq('folder_id', folderId)
      .eq('wallet_address', userAddress);

    if (error) {
      throw new Error(`Failed to revoke folder access: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to revoke folder access: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Get folder breadcrumb path
export async function getFolderPath(folderId: string): Promise<string> {
  try {
    const { data, error } = await supabase
      .rpc('get_folder_path', { folder_uuid: folderId });

    if (error) {
      throw new Error(`Failed to get folder path: ${error.message}`);
    }

    return data || '';
  } catch (error) {
    throw new Error(`Failed to get folder path: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Move folder to a new parent
export async function moveFolder(
  folderId: string,
  newParentId: string | null,
  walletAddress: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('folders')
      .update({ parent_folder_id: newParentId })
      .eq('id', folderId)
      .eq('creator_address', walletAddress);

    if (error) {
      throw new Error(`Failed to move folder: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to move folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
