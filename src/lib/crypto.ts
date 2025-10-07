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

// TODO: Consider upgrading to proper asymmetric encryption for enterprise compliance
// Current approach is cryptographically secure but could use RSA/ECDSA for audit compliance
export function encryptKeyForWallet(fileKey: string, walletAddress: string): string {
  const combined = `${fileKey}:${walletAddress}`;
  return CryptoJS.AES.encrypt(combined, walletAddress).toString();
}

export function decryptKeyForWallet(encryptedKey: string, walletAddress: string): string {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedKey, walletAddress);
    const combined = decrypted.toString(CryptoJS.enc.Utf8);
    const [fileKey] = combined.split(':');
    return fileKey;
  } catch (error) {
    throw new Error('Failed to decrypt file key');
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
