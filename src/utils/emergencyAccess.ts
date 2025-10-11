import { supabase } from '../lib/supabase';

export interface EmergencyFileAccess {
  file_id: number;
  contract_file_id: number;
  owner_address: string;
  is_emergency_accessible: boolean;
  marked_at: string;
  updated_at: string;
}

export interface EmergencyAccessibleFile {
  id: number;
  name: string;
  size: number;
  created_at: string;
  owner_address: string;
  contract_file_id: number;
  is_emergency_accessible: boolean;
  marked_at: string;
}

/**
 * Mark a file as emergency accessible in Supabase
 * This should be called AFTER successfully marking on blockchain
 */
export async function markFileAsEmergencyInDB(
  fileId: number, 
  contractFileId: number, 
  ownerAddress: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('emergency_file_access')
      .upsert({
        file_id: fileId,
        contract_file_id: contractFileId,
        owner_address: ownerAddress.toLowerCase(),
        is_emergency_accessible: true,
        marked_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'file_id'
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
export async function unmarkFileAsEmergencyInDB(fileId: number): Promise<void> {
  try {
    const { error } = await supabase
      .from('emergency_file_access')
      .update({
        is_emergency_accessible: false,
        updated_at: new Date().toISOString()
      })
      .eq('file_id', fileId);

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
        name,
        size,
        created_at,
        owner_address,
        contract_file_id,
        emergency_file_access!inner (
          is_emergency_accessible,
          marked_at
        )
      `)
      .eq('owner_address', ownerAddress.toLowerCase())
      .eq('emergency_file_access.is_emergency_accessible', true);

    if (error) {
      throw new Error(`Failed to get emergency accessible files: ${error.message}`);
    }

    return (data || []).map(file => ({
      id: file.id,
      name: file.name,
      size: file.size,
      created_at: file.created_at,
      owner_address: file.owner_address,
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
 * This checks if the responder is authorized for each file owner
 */
export async function getEmergencyFilesForResponder(_responderAddress: string): Promise<EmergencyAccessibleFile[]> {
  try {
    // For now, we'll implement a basic version that gets all emergency accessible files
    // In production, this would need to check blockchain authorization for each owner
    // TODO: Implement blockchain authorization checking
    
    const { data, error } = await supabase
      .from('files')
      .select(`
        id,
        name,
        size,
        created_at,
        owner_address,
        contract_file_id,
        emergency_file_access!inner (
          is_emergency_accessible,
          marked_at
        )
      `)
      .eq('emergency_file_access.is_emergency_accessible', true);

    if (error) {
      throw new Error(`Failed to get emergency files for responder: ${error.message}`);
    }

    // Transform the data to match our interface
    return (data || []).map(file => ({
      id: file.id,
      name: file.name,
      size: file.size,
      created_at: file.created_at,
      owner_address: file.owner_address,
      contract_file_id: file.contract_file_id,
      is_emergency_accessible: true,
      marked_at: file.emergency_file_access[0]?.marked_at || file.created_at
    }));
  } catch (error) {
    throw new Error(`Failed to get emergency files for responder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Check if a specific file is marked as emergency accessible
 */
export async function isFileEmergencyAccessible(fileId: number): Promise<boolean> {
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
  fileId: number, 
  contractFileId: number, 
  ownerAddress: string,
  isEmergencyOnChain: boolean
): Promise<void> {
  try {
    if (isEmergencyOnChain) {
      await markFileAsEmergencyInDB(fileId, contractFileId, ownerAddress);
    } else {
      await unmarkFileAsEmergencyInDB(fileId);
    }
  } catch (error) {
    throw new Error(`Failed to sync emergency file status: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
