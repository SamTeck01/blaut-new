import { abi, CONTRACT_ADDRESS } from '@/constant';
import { readContract } from 'wagmi/actions';
import { config } from '../wagmi';
import { supabase } from '../lib/supabase';
import { decryptKeyForWallet, encryptKeyForWallet } from '../lib/crypto';
import { grantFileAccess, getEncryptedKeyForUser } from './file';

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
  file_path: string;
  file_size: number;
  file_type: string;
  file_hash: string;
  created_at: string;
  uploader_address: string;
  contract_file_id: number;
  is_emergency_accessible: boolean;
  marked_at: string;
}

/**
 * Mark a file as emergency accessible in Supabase
 * This should be called AFTER successfully marking on blockchain
 * Automatically grants access to all existing emergency responders
 */
export async function markFileAsEmergencyInDB(
  fileId: string, 
  contractFileId: number, 
  ownerAddress: string,
  signMessage: (args: { message: string }) => Promise<string>
): Promise<void> {
  try {
    console.log(`🚨 Marking file ${fileId} as emergency accessible...`);
    
    // Step 1: Mark file as emergency accessible in database
    const { error } = await supabase
      .from('emergency_file_access')
      .insert({
        file_id: fileId,
        contract_file_id: contractFileId,
        owner_address: ownerAddress.toLowerCase(),
        is_emergency_accessible: true,
        marked_at: new Date().toISOString()
      });

    if (error) {
      throw new Error(`Failed to mark file as emergency accessible: ${error.message}`);
    }

    console.log(`✅ File marked as emergency accessible in database`);

    // Step 2: Grant access to all existing emergency responders
    try {
      await grantEmergencyAccessToFile(fileId, ownerAddress, signMessage);
      console.log(`🎉 Emergency access granted to all responders for file`);
    } catch (accessError) {
      console.error(`⚠️ Failed to grant emergency access to responders:`, accessError);
      // Don't fail the whole operation, but log the error
      // The file is still marked as emergency accessible, access can be granted later
    }

  } catch (error) {
    throw new Error(`Failed to mark file as emergency accessible: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
        file_path,
        file_size,
        file_type,
        file_hash,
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
      file_path: file.file_path,
      file_size: file.file_size,
      file_type: file.file_type,
      file_hash: file.file_hash,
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
 * Check if a responder is authorized by a specific owner on the blockchain
 */
async function isResponderAuthorizedByOwner(
  ownerAddress: string,
  responderAddress: string
): Promise<boolean> {
  try {
    const result = await readContract(config, {
      address: CONTRACT_ADDRESS,
      abi,
      functionName: 'getEmergencyRespondersFor',
      args: [ownerAddress as `0x${string}`],
    });

    const responders = result as string[];
    return responders.some(
      addr => addr.toLowerCase() === responderAddress.toLowerCase()
    );
  } catch (error) {
    console.error('Error checking responder authorization:', error);
    return false;
  }
}

/**
 * Get all emergency accessible files that a responder can access
 * This uses the database function that properly handles the query
 */
export async function getEmergencyFilesForResponder(responderAddress: string): Promise<EmergencyAccessibleFile[]> {
  try {
    // First, get all emergency accessible files from the database
    const { data, error } = await supabase
      .rpc('get_emergency_files_for_responder', { 
        responder_addr: responderAddress.toLowerCase() 
      });

    if (error) {
      throw new Error(`Failed to get emergency files for responder: ${error.message}`);
    }

    

    const dbFiles = (data || []) as EmergencyAccessibleFile[];

    // If no files found, return empty array
    if (dbFiles.length === 0) {
      return [];
    }

    // Group files by owner for efficient blockchain verification
    const filesByOwner = dbFiles.reduce((acc, file) => {
      if (!acc[file.uploader_address]) {
        acc[file.uploader_address] = [];
      }
      acc[file.uploader_address].push(file);
      return acc;
    }, {} as Record<string, EmergencyAccessibleFile[]>);

    // Verify blockchain authorization for each owner
    const verifiedFiles: EmergencyAccessibleFile[] = [];
    
    await Promise.all(
      Object.entries(filesByOwner).map(async ([ownerAddress, files]) => {
        const isAuthorized = await isResponderAuthorizedByOwner(
          ownerAddress,
          responderAddress
        );

        if (isAuthorized) {
          verifiedFiles.push(...files);
        }
      })
    );

    return verifiedFiles;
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

/**
 * Create file_access entries for an emergency responder for all emergency accessible files
 * This makes emergency responders work exactly like regular shared users
 */
export async function grantEmergencyAccessToResponder(
  ownerAddress: string,
  responderAddress: string,
  signMessage: (args: { message: string }) => Promise<string>
): Promise<void> {
  try {
    console.log(`🚨 Creating emergency access for responder: ${responderAddress}`);
    
    // Get all emergency accessible files for this owner
    const emergencyFiles = await getEmergencyAccessibleFiles(ownerAddress);
    console.log(`📁 Found ${emergencyFiles.length} emergency accessible files`);
    
    for (const file of emergencyFiles) {
      try {
        // Get the owner's encrypted key for this file
        const ownerEncryptedKey = await getEncryptedKeyForUser(file.id, ownerAddress);
        if (!ownerEncryptedKey) {
          console.warn(`⚠️ No encrypted key found for file ${file.id}, skipping...`);
          continue;
        }

        // Decrypt the file key using the owner's wallet
        const fileKey = await decryptKeyForWallet(ownerEncryptedKey, ownerAddress, signMessage);
        
        // Re-encrypt the file key for the emergency responder
        const responderEncryptedKey = await encryptKeyForWallet(fileKey, responderAddress, signMessage);
        
        // Grant access to the responder (creates file_access entry)
        await grantFileAccess(file.id, responderAddress, responderEncryptedKey, ownerAddress);
        
        console.log(`✅ Granted emergency access to file: ${file.file_name}`);
      } catch (fileError) {
        console.error(`❌ Failed to grant access to file ${file.id}:`, fileError);
        // Continue with other files even if one fails
      }
    }
    
    console.log(`🎉 Emergency access setup complete for ${responderAddress}`);
  } catch (error) {
    throw new Error(`Failed to grant emergency access to responder: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Create file_access entries for all current emergency responders when a file is marked as emergency accessible
 */
export async function grantEmergencyAccessToFile(
  fileId: string,
  ownerAddress: string,
  signMessage: (args: { message: string }) => Promise<string>
): Promise<void> {
  try {
    console.log(`🚨 Setting up emergency access for file: ${fileId}`);
    
    // Get all emergency responders for this owner from blockchain
    const result = await readContract(config, {
      abi,
      address: CONTRACT_ADDRESS,
      functionName: 'getMyEmergencyResponders',
      account: ownerAddress as `0x${string}`
    });

    const responders = result as string[];
    
    if (!responders || responders.length === 0) {
      console.log('📭 No emergency responders found, skipping key creation');
      return;
    }

    console.log(`👥 Found ${responders.length} emergency responders`);

    // Get the owner's encrypted key for this file
    const ownerEncryptedKey = await getEncryptedKeyForUser(fileId, ownerAddress);
    if (!ownerEncryptedKey) {
      throw new Error('Could not find owner encrypted key for file');
    }

    // Decrypt the file key using the owner's wallet
    const fileKey = await decryptKeyForWallet(ownerEncryptedKey, ownerAddress, signMessage);

    // Create file_access entries for each responder
    for (const responderAddress of responders) {
      try {
        const responderEncryptedKey = await encryptKeyForWallet(fileKey, responderAddress, signMessage);
        await grantFileAccess(fileId, responderAddress, responderEncryptedKey, ownerAddress);
        console.log(`✅ Granted emergency access to responder: ${responderAddress.slice(0, 10)}...`);
      } catch (responderError) {
        console.error(`❌ Failed to grant access to responder ${responderAddress}:`, responderError);
        // Continue with other responders even if one fails
      }
    }
    
    console.log(`🎉 Emergency access setup complete for file`);
  } catch (error) {
    throw new Error(`Failed to grant emergency access to file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
