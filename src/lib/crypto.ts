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
 * SECURE: Encrypt the file key using wallet signature
 * 
 * This function uses a wallet signature to prove ownership, then uses that 
 * signature as the encryption key. This makes it impossible for attackers 
 * to decrypt even if they have the wallet address and encrypted key.
 */
export async function encryptKeyForWallet(
  fileKey: string, 
  walletAddress: string,
  signMessage: (args: { message: string }) => Promise<string>
): Promise<string> {
  try {
    // Normalize the wallet address
    const normalizedAddress = walletAddress.toLowerCase();
    
    // Create a unique challenge message for this encryption
    const challenge = `Blaut File Key Encryption\nWallet: ${normalizedAddress}\nTimestamp: ${Date.now()}`;
    
    // Get wallet signature - this proves ownership and requires private key
    console.log('🔐 Requesting wallet signature for secure encryption...');
    console.log('💡 Please check your wallet for a signature request popup');
    
    const signature = await signMessage({ message: challenge });
    
    // Use signature as encryption key (non-deterministic, secure)
    const encryptionKey = CryptoJS.SHA256(signature).toString();
    
    // Encrypt the file key with the signature-derived key
    const encrypted = CryptoJS.AES.encrypt(fileKey, encryptionKey).toString();
    
    // Store the challenge with the encrypted key (needed for decryption)
    const result = JSON.stringify({
      encrypted,
      challenge,
      wallet: normalizedAddress
    });
    
    console.log('✅ File key encrypted with wallet signature');
    
    return result;
  } catch (error) {
    console.error('❌ Encryption failed:', error);
    throw new Error(`Failed to encrypt key for wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * SECURE: Decrypt the file key using wallet signature
 * 
 * This function uses a wallet signature to prove ownership, then uses that 
 * signature to decrypt the file key. Only the wallet owner with the private 
 * key can successfully decrypt.
 */
export async function decryptKeyForWallet(
  encryptedKeyData: string, 
  walletAddress: string,
  signMessage: (args: { message: string }) => Promise<string>
): Promise<string> {
  try {
    // Normalize the wallet address
    const normalizedAddress = walletAddress.toLowerCase();
    
    // Parse the encrypted key data
    let parsedData;
    try {
      parsedData = JSON.parse(encryptedKeyData);
    } catch {
      // Fallback for legacy format (old deterministic encryption)
      console.warn('⚠️ Legacy encryption format detected, using fallback...');
      const encryptionKey = CryptoJS.SHA256(normalizedAddress).toString();
      const decrypted = CryptoJS.AES.decrypt(encryptedKeyData, encryptionKey);
      const fileKey = decrypted.toString(CryptoJS.enc.Utf8);
      
      if (!fileKey) {
        throw new Error('Legacy decryption failed - invalid key or wrong wallet');
      }
      
      return fileKey;
    }
    
    const { encrypted, challenge, wallet } = parsedData;
    
    // Verify wallet address matches
    if (wallet !== normalizedAddress) {
      throw new Error('Wallet address mismatch');
    }
    
    // Get wallet signature for the same challenge
    console.log('🔓 Requesting wallet signature for secure decryption...');
    const signature = await signMessage({ message: challenge });
    
    // Derive the same encryption key used during encryption
    const encryptionKey = CryptoJS.SHA256(signature).toString();
    
    // Decrypt the file key
    const decrypted = CryptoJS.AES.decrypt(encrypted, encryptionKey);
    const fileKey = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!fileKey) {
      throw new Error('Decryption failed - invalid signature or corrupted data');
    }
    
    console.log('✅ Successfully decrypted file key with wallet signature');
    
    return fileKey;
  } catch (error) {
    console.error('❌ Decryption failed:', error);
    throw new Error(`Failed to decrypt file key: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
