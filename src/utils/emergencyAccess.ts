import { supabase } from '../lib/supabase';

export interface EmergencyFileAccess {
  file_id: string;
  contract_file_id: number;
  owner_address: string;
  is_emergency_accessible: boolean;
  marked_at: string;
  updated_at: string;
}

export interface EmergencyAccessibleFile {
  id: string;
  file_name: string;
  file_size: number;
  created_at: string;
  uploader_address: string;
  contract_file_id: number;
  is_emergency_accessible: boolean;
  marked_at: string;
}

/**
 * Mark a file as emergency accessible in Supabase
 * This should be called AFTER successfully marking on blockchain
 */
export async function markFileAsEmergencyInDB(
  fileId: string, 
  contractFileId: number, 
  ownerAddress: string
): Promise<void> {
  try {
    const { error } = await supabase
      .rpc('sync_emergency_file_status', {
        p_file_id: fileId,
        p_contract_file_id: contractFileId,
        p_owner_address: ownerAddress.toLowerCase(),
        p_is_emergency: true
      });

    if (error) {
      throw new Error(`Failed to mark file as emergency accessible: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to update emergency access in database: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Remove emergency access from a file in Supabase
 * This should be called AFTER successfully unmarking on blockchain
 */
export async function unmarkFileAsEmergencyInDB(
  fileId: string, 
  contractFileId: number, 
  ownerAddress: string
): Promise<void> {
  try {
    const { error } = await supabase
      .rpc('sync_emergency_file_status', {
        p_file_id: fileId,
        p_contract_file_id: contractFileId,
        p_owner_address: ownerAddress.toLowerCase(),
        p_is_emergency: false
      });

    if (error) {
      throw new Error(`Failed to remove emergency access: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to update emergency access in database: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get all files that are marked as emergency accessible for a specific owner
 */
export async function getEmergencyAccessibleFiles(ownerAddress: string): Promise<EmergencyAccessibleFile[]> {
  try {
    const { data, error } = await supabase
      .from('files')
      .select(`
        id,
        file_name,
        file_size,
        created_at,
        uploader_address,
        contract_file_id,
        emergency_file_access!inner (
          is_emergency_accessible,
          marked_at
        )
      `)
      .eq('uploader_address', ownerAddress.toLowerCase())
      .eq('emergency_file_access.is_emergency_accessible', true);

    if (error) {
      throw new Error(`Failed to get emergency accessible files: ${error.message}`);
    }

    return (data || []).map(file => ({
      id: file.id,
      file_name: file.file_name,
      file_size: file.file_size,
      created_at: file.created_at,
      uploader_address: file.uploader_address,
      contract_file_id: file.contract_file_id,
      is_emergency_accessible: true,
      marked_at: file.emergency_file_access[0]?.marked_at || file.created_at
    }));
  } catch (error) {
    throw new Error(`Failed to get emergency accessible files: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get all emergency accessible files that a responder can access
 * This uses the database function that properly handles the query
 */
export async function getEmergencyFilesForResponder(responderAddress: string): Promise<EmergencyAccessibleFile[]> {
  try {
    const { data, error } = await supabase
      .rpc('get_emergency_files_for_responder', { 
        responder_addr: responderAddress.toLowerCase() 
      });

    if (error) {
      throw new Error(`Failed to get emergency files for responder: ${error.message}`);
    }

    // Transform the data to match our interface
    return (data || []).map((file:EmergencyAccessibleFile) => ({
      id: file.id,
      file_name: file.file_name,
      file_size: file.file_size,
      created_at: file.created_at,
      uploader_address: file.uploader_address,
      contract_file_id: file.contract_file_id,
      is_emergency_accessible: file.is_emergency_accessible,
      marked_at: file.marked_at
    }));
  } catch (error) {
    throw new Error(`Failed to get emergency files for responder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Check if a specific file is marked as emergency accessible
 */
export async function isFileEmergencyAccessible(fileId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('emergency_file_access')
      .select('is_emergency_accessible')
      .eq('file_id', fileId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return false; // No record found
      }
      throw new Error(`Failed to check emergency access: ${error.message}`);
    }

    return data?.is_emergency_accessible || false;
  } catch (error) {
    console.error('Error checking emergency access:', error);
    return false;
  }
}

/**
 * Sync blockchain emergency file status with database
 * This can be used to ensure database is in sync with blockchain
 */
export async function syncEmergencyFileStatus(
  fileId: string, 
  contractFileId: number, 
  ownerAddress: string,
  isEmergencyOnChain: boolean
): Promise<void> {
  try {
    const { error } = await supabase
      .rpc('sync_emergency_file_status', {
        p_file_id: fileId,
        p_contract_file_id: contractFileId,
        p_owner_address: ownerAddress.toLowerCase(),
        p_is_emergency: isEmergencyOnChain
      });

    if (error) {
      throw new Error(`Failed to sync emergency file status: ${error.message}`);
    }
  } catch (error) {
    throw new Error(`Failed to sync emergency file status: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
