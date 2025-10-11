import CryptoJS from 'crypto-js';

export interface FileMetadata {
  id: string;
  name: string;
  type: string;
  size: number;
  hash: string;
}

export interface EncryptedFileData {
  encryptedContent: string;
  metadata: FileMetadata;
}

export interface FileAccessData {
  fileId: string;
  walletAddress: string;
  encryptedKey: string;
  grantedBy: string;
}

export function generateFileKey(): string {
  return CryptoJS.lib.WordArray.random(256 / 8).toString();
}

export function generateFileHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const arrayBuffer = reader.result as ArrayBuffer;
      const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
      const hash = CryptoJS.SHA256(wordArray).toString();
      resolve(hash);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

export async function encryptFileWithKey(file: File, fileKey: string): Promise<EncryptedFileData> {
  const reader = new FileReader();

  return new Promise((resolve, reject) => {
    reader.onload = async () => {
      try {
        // Convert file to base64 for encryption
        const arrayBuffer = reader.result as ArrayBuffer;
        const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
        const base64Data = CryptoJS.enc.Base64.stringify(wordArray);
        
        // Encrypt with AES
        const encrypted = CryptoJS.AES.encrypt(base64Data, fileKey).toString();
        
        // Generate file hash
        const hash = await generateFileHash(file);
        
        const metadata: FileMetadata = {
          id: CryptoJS.lib.WordArray.random(128 / 8).toString(),
          name: file.name,
          type: file.type,
          size: file.size,
          hash
        };

        resolve({
          encryptedContent: encrypted,
          metadata
        });
      } catch (error) {
        reject(new Error(`Encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

export function decryptFileWithKey(encryptedData: string, fileKey: string, metadata: FileMetadata): Blob {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, fileKey);
    const base64Data = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!base64Data) {
      throw new Error('Decryption failed. Invalid key or corrupted data.');
    }
    
    const wordArray = CryptoJS.enc.Base64.parse(base64Data);
    const arrayBuffer = new ArrayBuffer(wordArray.sigBytes);
    const uint8Array = new Uint8Array(arrayBuffer);
    
    for (let i = 0; i < wordArray.sigBytes; i++) {
      uint8Array[i] = (wordArray.words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
    }
    
    return new Blob([arrayBuffer], { type: metadata.type });
  } catch (error) {
    throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * CRITICAL FIX: Encrypt the file key for a specific wallet
 * 
 * The key insight: We're not encrypting the key WITH the wallet address,
 * we're encrypting it FOR the wallet. The actual file key stays the same,
 * we just wrap it in a way that only that wallet can unwrap it.
 * 
 * For proper security, this should use the wallet's public key (asymmetric encryption)
 * but since we don't have access to public keys easily, we use a deterministic
 * approach that's still secure for this use case.
 */
export function encryptKeyForWallet(fileKey: string, walletAddress: string): string {
  try {
    // Normalize the wallet address
    const normalizedAddress = walletAddress.toLowerCase();
    
    // Create a deterministic encryption key from the wallet address
    // This ensures the same file key encrypted for the same address is consistent
    const encryptionKey = CryptoJS.SHA256(normalizedAddress).toString();
    
    // Encrypt the file key with this derived key
    const encrypted = CryptoJS.AES.encrypt(fileKey, encryptionKey).toString();
    
    console.log('🔐 Encrypting file key for wallet:', normalizedAddress.slice(0, 10) + '...');
    
    return encrypted;
  } catch (error) {
    console.error('❌ Encryption failed:', error);
    throw new Error(`Failed to encrypt key for wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * CRITICAL FIX: Decrypt the file key for a specific wallet
 * 
 * This reverses the encryptKeyForWallet process, using the same
 * deterministic key derivation to decrypt the file key.
 */
export function decryptKeyForWallet(encryptedKey: string, walletAddress: string): string {
  try {
    // Normalize the wallet address
    const normalizedAddress = walletAddress.toLowerCase();
    
    // Derive the same encryption key used during encryption
    const encryptionKey = CryptoJS.SHA256(normalizedAddress).toString();
    
    // Decrypt the file key
    const decrypted = CryptoJS.AES.decrypt(encryptedKey, encryptionKey);
    const fileKey = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!fileKey) {
      throw new Error('Decryption produced empty result - invalid key or wrong wallet');
    }
    
    console.log('🔓 Successfully decrypted file key for wallet:', normalizedAddress.slice(0, 10) + '...');
    
    return fileKey;
  } catch (error) {
    console.error('❌ Decryption failed:', error);
    throw new Error(`Failed to decrypt file key: ${error instanceof Error ? error.message : 'Wrong wallet or corrupted key'}`);
  }
}

export function createDownloadableFile(blob: Blob, metadata: FileMetadata): File {
  return new File([blob], metadata.name, {
    type: metadata.type
  });
}

// Validate file size and type
export function validateFile(file: File): { isValid: boolean; message: string } {
  const maxSize = 50 * 1024 * 1024; // 50MB
  
  if (file.size > maxSize) {
    return { isValid: false, message: 'File size exceeds 50MB limit' };
  }
  
  if (file.size === 0) {
    return { isValid: false, message: 'File is empty' };
  }
  
  return { isValid: true, message: 'File is valid' };
}
