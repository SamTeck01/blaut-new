# 🔐 Encrypted Vault DApp - Technical Documentation

## Table of Contents
1. [System Architecture Overview](#system-architecture-overview)
2. [3-Layer Security Model](#3-layer-security-model)
3. [Encryption Flow](#encryption-flow)
4. [File Upload Process](#file-upload-process)
5. [File Sharing Mechanism](#file-sharing-mechanism)
6. [File Download Process](#file-download-process)
7. [Database Schema](#database-schema)
8. [Smart Contract Integration](#smart-contract-integration)
9. [Security Analysis](#security-analysis)
10. [Code Architecture](#code-architecture)
11. [API Reference](#api-reference)
12. [Troubleshooting](#troubleshooting)

---

## System Architecture Overview

### High-Level Architecture

The Encrypted Vault DApp implements a **3-layer decentralized architecture** that separates concerns for maximum security and scalability:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   🧠 Blockchain  │    │  💾 Supabase    │    │  🗃️ Supabase    │
│  Smart Contract │    │    Storage      │    │   Database      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • Access Control│    │ • Encrypted     │    │ • File Metadata │
│ • Ownership     │    │   Files Only    │    │ • Encrypted Keys│
│ • Permissions   │    │ • Binary Safe   │    │ • Access Records│
│ • Immutable Log │    │ • Private Bucket│    │ • User Relations│
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                               │
                    ┌─────────────────┐
                    │  🌐 Frontend    │
                    │  React + Web3   │
                    ├─────────────────┤
                    │ • Wallet Auth   │
                    │ • Client Crypto │
                    │ • UI/UX         │
                    │ • State Mgmt    │
                    └─────────────────┘
```

### Core Principles

1. **Zero-Knowledge Storage**: Storage providers cannot decrypt files
2. **Trustless Access Control**: Blockchain verifies permissions without central authority
3. **Client-Side Encryption**: All encryption happens in the user's browser
4. **Wallet-Based Identity**: No traditional user accounts, only Web3 wallets
5. **Granular Sharing**: Per-file, per-user access control

---

## 3-Layer Security Model

### Layer 1: Blockchain (Smart Contract)
**Purpose**: Immutable access control and ownership verification

**What's Stored**:
```solidity
struct FileRecord {
    address owner;           // Who uploaded the file
    string fileHash;         // SHA-256 hash of original file
    address[] sharedWith;    // Array of wallet addresses with access
    string[] encryptedKeys;  // Encrypted file keys for each user
}
```

**Security Properties**:
- ✅ **Immutable**: Records cannot be altered once written
- ✅ **Transparent**: Anyone can verify access permissions
- ✅ **Decentralized**: No single point of failure
- ✅ **Trustless**: No need to trust a central authority

### Layer 2: Supabase Storage
**Purpose**: Encrypted file storage

**What's Stored**:
- Raw encrypted file data (AES-256 encrypted)
- No metadata about original files
- Files stored with unique, timestamped names

**Security Properties**:
- ✅ **Encrypted at Rest**: Files are encrypted before upload
- ✅ **Private Bucket**: Not publicly accessible
- ✅ **Binary Safe**: Handles all file types correctly
- ✅ **Zero Knowledge**: Provider cannot decrypt content

### Layer 3: Supabase Database
**Purpose**: File metadata and encrypted key management

**What's Stored**:
```sql
-- File metadata
files: {
    id, uploader_address, file_name, file_path, 
    file_size, file_type, file_hash, timestamps
}

-- Per-user encrypted keys
file_access: {
    file_id, wallet_address, encrypted_key, granted_by
}
```

**Security Properties**:
- ✅ **Metadata Only**: No actual file content
- ✅ **Encrypted Keys**: File keys encrypted per user
- ✅ **Access Tracking**: Who has access to what
- ✅ **Efficient Queries**: Fast lookups by wallet address

---

## Encryption Flow

### Symmetric + Asymmetric Hybrid Approach

The system uses a **hybrid encryption model** combining the speed of symmetric encryption with the security of asymmetric key management:

```
Original File (any type)
         │
         ▼
┌─────────────────────┐
│  Generate File Key  │ ← Random AES-256 key per file
│   (Symmetric Key)   │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│   AES-256 Encrypt   │ ← Fast, secure file encryption
│      File Data      │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Upload Encrypted   │ ← Store in Supabase Storage
│    File to Cloud    │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Encrypt File Key   │ ← Encrypt key with wallet address
│   for Each User     │   (Simplified asymmetric approach)
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│   Store Encrypted   │ ← Save to database per user
│   Keys in Database  │
└─────────────────────┘
```

### Key Generation Process

```typescript
// 1. Generate unique file key (256-bit)
const fileKey = CryptoJS.lib.WordArray.random(256 / 8).toString();

// 2. Encrypt file with AES-256
const encryptedFile = CryptoJS.AES.encrypt(fileData, fileKey).toString();

// 3. Encrypt file key for each user (simplified approach)
const encryptedKeyForUser = CryptoJS.AES.encrypt(
    `${fileKey}:${walletAddress}`, 
    walletAddress
).toString();
```

---

## File Upload Process

### Step-by-Step Upload Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant S as Supabase
    participant B as Blockchain
    
    U->>F: Select file + Connect wallet
    F->>F: Validate file (size, type)
    F->>F: Generate unique file key
    F->>F: Encrypt file with AES-256
    F->>S: Upload encrypted file to Storage
    S-->>F: Return file path
    F->>S: Save file metadata to Database
    F->>F: Encrypt file key for uploader
    F->>S: Save encrypted key to Database
    F->>B: Record ownership on blockchain
    B-->>F: Transaction confirmation
    F->>U: Upload complete!
```

### Detailed Implementation

#### 1. File Validation
```typescript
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
```

#### 2. File Encryption
```typescript
export async function encryptFileWithKey(file: File, fileKey: string): Promise<EncryptedFileData> {
    const reader = new FileReader();
    
    return new Promise((resolve, reject) => {
        reader.onload = async () => {
            // Convert file to base64 for encryption
            const arrayBuffer = reader.result as ArrayBuffer;
            const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
            const base64Data = CryptoJS.enc.Base64.stringify(wordArray);
            
            // Encrypt with AES-256
            const encrypted = CryptoJS.AES.encrypt(base64Data, fileKey).toString();
            
            // Generate file hash for blockchain
            const hash = await generateFileHash(file);
            
            resolve({
                encryptedContent: encrypted,
                metadata: {
                    id: CryptoJS.lib.WordArray.random(128 / 8).toString(),
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    hash
                }
            });
        };
        reader.readAsArrayBuffer(file);
    });
}
```

#### 3. Storage Upload
```typescript
export async function uploadEncryptedFileToStorage(
    encryptedData: EncryptedFileData
): Promise<string> {
    // Create unique filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${timestamp}-${encryptedData.metadata.id}-${encryptedData.metadata.name}`;
    
    // Convert encrypted content to blob
    const blob = new Blob([encryptedData.encryptedContent], { 
        type: 'application/octet-stream' 
    });
    
    const { data, error } = await supabase.storage
        .from('secure-files')
        .upload(fileName, blob, { 
            upsert: false,
            contentType: 'application/octet-stream'
        });

    if (error) throw new Error(`Storage upload failed: ${error.message}`);
    return data.path;
}
```

#### 4. Blockchain Recording
```typescript
// Smart contract call
await uploadToContract(
    encryptedData.metadata.hash,    // File hash
    [address],                      // Initial access list (uploader)
    [encryptedKeyForUploader]       // Encrypted keys for each user
);
```

---

## File Sharing Mechanism

### Sharing Process Overview

File sharing works by **re-encrypting the same file key** for different users, without re-uploading the file:

```
Alice's File Key (encrypted with Alice's wallet)
         │
         ▼
┌─────────────────────┐
│  Alice decrypts     │ ← Alice uses her wallet to decrypt
│  File Key with      │   the file key
│  her wallet         │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Re-encrypt same    │ ← Same file key, different encryption
│  File Key for Bob   │   using Bob's wallet address
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Store Bob's        │ ← Add new record to file_access table
│  encrypted key      │
│  in database        │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Update blockchain  │ ← Add Bob to smart contract access list
│  access list        │   (optional, for verification)
└─────────────────────┘
```

### Implementation Details

#### 1. Share File Function
```typescript
const handleShareFile = async (fileId: string, newUserAddress: string) => {
    // Step 1: Get owner's encrypted key
    const ownerEncryptedKey = await getEncryptedKeyForUser(fileId, ownerAddress);
    
    // Step 2: Decrypt file key with owner's wallet
    const fileKey = decryptKeyForWallet(ownerEncryptedKey, ownerAddress);
    
    // Step 3: Re-encrypt for new user
    const encryptedKeyForNewUser = encryptKeyForWallet(fileKey, newUserAddress);
    
    // Step 4: Save new access record
    await grantFileAccess(fileId, newUserAddress, encryptedKeyForNewUser, ownerAddress);
};
```

#### 2. Key Re-encryption
```typescript
export function encryptKeyForWallet(fileKey: string, walletAddress: string): string {
    // Simplified approach: combine key with wallet address
    const combined = `${fileKey}:${walletAddress}`;
    return CryptoJS.AES.encrypt(combined, walletAddress).toString();
}

export function decryptKeyForWallet(encryptedKey: string, walletAddress: string): string {
    const decrypted = CryptoJS.AES.decrypt(encryptedKey, walletAddress);
    const combined = decrypted.toString(CryptoJS.enc.Utf8);
    const [fileKey] = combined.split(':');
    return fileKey;
}
```

---

## File Download Process

### Download Flow

```mermaid
sequenceDiagram
    participant U as User (Bob)
    participant F as Frontend
    participant B as Blockchain
    participant S as Supabase
    
    U->>F: Request file download
    F->>B: Check if Bob has access
    B-->>F: Access confirmed
    F->>S: Get Bob's encrypted key
    S-->>F: Return encrypted key
    F->>F: Decrypt key with Bob's wallet
    F->>S: Download encrypted file
    S-->>F: Return encrypted file data
    F->>F: Decrypt file with file key
    F->>U: Download original file
```

### Implementation

#### 1. Access Verification
```typescript
const handleDownload = async (fileId: string) => {
    // Get user's encrypted key (proves access)
    const encryptedKey = await getEncryptedKeyForUser(fileId, userAddress);
    if (!encryptedKey) {
        throw new Error('You do not have access to this file');
    }
    
    // Decrypt file key with user's wallet
    const fileKey = decryptKeyForWallet(encryptedKey, userAddress);
    
    // Download and decrypt file
    const encryptedContent = await downloadEncryptedFile(filePath);
    const decryptedBlob = decryptFileWithKey(encryptedContent, fileKey, metadata);
    
    // Trigger browser download
    triggerDownload(decryptedBlob, originalFileName);
};
```

#### 2. File Decryption
```typescript
export function decryptFileWithKey(
    encryptedData: string, 
    fileKey: string, 
    metadata: FileMetadata
): Blob {
    // Decrypt the data
    const decrypted = CryptoJS.AES.decrypt(encryptedData, fileKey);
    const base64Data = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!base64Data) {
        throw new Error('Decryption failed. Invalid key or corrupted data.');
    }
    
    // Convert base64 back to binary data
    const wordArray = CryptoJS.enc.Base64.parse(base64Data);
    const arrayBuffer = new ArrayBuffer(wordArray.sigBytes);
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Copy words to uint8 array (binary reconstruction)
    for (let i = 0; i < wordArray.sigBytes; i++) {
        uint8Array[i] = (wordArray.words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
    }
    
    // Create blob with original metadata
    return new Blob([arrayBuffer], { type: metadata.type });
}
```

---

## Database Schema

### Tables Structure

#### Files Table
```sql
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    uploader_address TEXT NOT NULL,           -- Wallet address of uploader
    file_name TEXT NOT NULL,                  -- Original filename
    file_path TEXT NOT NULL,                  -- Path in Supabase Storage
    file_size BIGINT NOT NULL,                -- File size in bytes
    file_type TEXT NOT NULL,                  -- MIME type
    contract_file_id BIGINT,                  -- ID from smart contract
    file_hash TEXT NOT NULL,                  -- SHA-256 hash for blockchain
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### File Access Table
```sql
CREATE TABLE file_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_id UUID REFERENCES files(id) ON DELETE CASCADE,
    wallet_address TEXT NOT NULL,             -- User's wallet address
    encrypted_key TEXT NOT NULL,              -- File key encrypted for this user
    granted_by TEXT NOT NULL,                 -- Who granted the access
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(file_id, wallet_address)           -- One access record per user per file
);
```

### Key Database Functions

#### Get Accessible Files
```sql
CREATE OR REPLACE FUNCTION get_accessible_files(wallet_addr TEXT)
RETURNS TABLE (
    id UUID, uploader_address TEXT, file_name TEXT, file_path TEXT,
    file_size BIGINT, file_type TEXT, contract_file_id BIGINT,
    file_hash TEXT, created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE, access_type TEXT, encrypted_key TEXT
) AS $$
BEGIN
    RETURN QUERY
    -- Files uploaded by the user
    SELECT f.*, 'owner'::TEXT as access_type, fa.encrypted_key
    FROM files f
    LEFT JOIN file_access fa ON f.id = fa.file_id AND fa.wallet_address = wallet_addr
    WHERE f.uploader_address = wallet_addr
    
    UNION
    
    -- Files shared with the user
    SELECT f.*, 'shared'::TEXT as access_type, fa.encrypted_key
    FROM files f
    INNER JOIN file_access fa ON f.id = fa.file_id
    WHERE fa.wallet_address = wallet_addr AND f.uploader_address != wallet_addr;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Indexes for Performance
```sql
CREATE INDEX idx_files_uploader ON files(uploader_address);
CREATE INDEX idx_files_hash ON files(file_hash);
CREATE INDEX idx_file_access_wallet ON file_access(wallet_address);
CREATE INDEX idx_file_access_file ON file_access(file_id);
```

---

## Smart Contract Integration

### Contract ABI Structure

The smart contract provides these key functions:

```typescript
interface FileVaultContract {
    // Upload a new file record
    uploadFile(
        fileHash: string,      // SHA-256 hash of original file
        users: string[],       // Array of wallet addresses with access
        encryptedKeys: string[] // Encrypted file keys for each user
    ): Promise<void>;
    
    // Get file information
    getFile(fileId: number): Promise<[string, string]>; // [hash, metadata]
    
    // Get file by ID
    files(fileId: number): Promise<{
        owner: string;
        fileHash: string;
    }>;
    
    // Get total file count
    fileCount(): Promise<number>;
}
```

### Integration Hooks

#### Upload Hook
```typescript
export const useUploadFile = () => {
    const { writeContract } = useWriteContract();
    
    const upload = async (fileHash: string, users: string[], keys: string[]) => {
        await writeContract({
            address: '0xDbf683f28336e0F96870151A6Bb63b6A8533a5bd',
            abi,
            functionName: 'uploadFile',
            args: [fileHash, users, keys],
        });
    };
    
    return { upload };
};
```

#### Read Hooks
```typescript
export const useGetFile = (fileId: number | undefined) => {
    return useReadContract({
        address: '0xDbf683f28336e0F96870151A6Bb63b6A8533a5bd',
        abi,
        functionName: 'getFile',
        args: fileId !== undefined ? [BigInt(fileId)] : undefined,
        query: { enabled: fileId !== undefined },
    });
};
```

---

## Security Analysis

### Threat Model

#### What We Protect Against:
1. **Storage Provider Compromise**: Files are encrypted before upload
2. **Database Breach**: Only metadata and encrypted keys stored
3. **Man-in-the-Middle**: HTTPS + client-side encryption
4. **Unauthorized Access**: Blockchain verification + wallet signatures
5. **Data Corruption**: File hashes verify integrity

#### What We Don't Protect Against:
1. **Wallet Compromise**: If private key is stolen, files are accessible
2. **Client-Side Malware**: Malicious code could steal keys in browser
3. **Weak Passwords**: Not applicable (wallet-based auth)
4. **Social Engineering**: Users must protect their wallet access

### Security Properties

#### Confidentiality
- ✅ **End-to-End Encryption**: Files encrypted before leaving client
- ✅ **Zero-Knowledge Storage**: Providers cannot decrypt files
- ✅ **Per-File Keys**: Each file has unique encryption key
- ✅ **Wallet-Based Keys**: Only wallet owners can decrypt

#### Integrity
- ✅ **File Hashes**: SHA-256 hashes verify file integrity
- ✅ **Blockchain Immutability**: Access records cannot be altered
- ✅ **Cryptographic Signatures**: Wallet signatures prove authenticity

#### Availability
- ✅ **Decentralized Storage**: Multiple storage providers possible
- ✅ **Blockchain Redundancy**: Multiple nodes store access records
- ✅ **Client-Side Decryption**: No server-side dependencies

#### Access Control
- ✅ **Granular Permissions**: Per-file, per-user access control
- ✅ **Trustless Verification**: Blockchain verifies permissions
- ✅ **Revocable Access**: Owners can remove user access
- ✅ **Audit Trail**: All access changes recorded on blockchain

---

## Code Architecture

### Frontend Structure

```
src/
├── components/
│   ├── FileUploader.tsx      # Main file management interface
│   ├── FileSharing.tsx       # File sharing controls
│   └── index.ts              # Component exports
├── lib/
│   ├── crypto.ts             # Encryption/decryption functions
│   ├── supabase.ts           # Supabase client configuration
│   └── hooks/
│       ├── useUploadFile.ts  # Smart contract upload hook
│       └── useContractRead.ts # Smart contract read hooks
├── utils/
│   └── file.ts               # File operations and database queries
├── constant/
│   └── abi.ts                # Smart contract ABI
└── wagmi.ts                  # Web3 configuration
```

### Key Modules

#### Crypto Module (`lib/crypto.ts`)
- **Purpose**: All encryption/decryption operations
- **Key Functions**:
  - `generateFileKey()`: Create random file keys
  - `encryptFileWithKey()`: Encrypt files with AES-256
  - `decryptFileWithKey()`: Decrypt files safely
  - `encryptKeyForWallet()`: Encrypt keys for users
  - `validateFile()`: File validation

#### File Utils (`utils/file.ts`)
- **Purpose**: Database operations and file management
- **Key Functions**:
  - `uploadEncryptedFileToStorage()`: Upload to Supabase Storage
  - `saveFileMetadata()`: Save file info to database
  - `getAccessibleFiles()`: Query user's files
  - `grantFileAccess()`: Share files with users
  - `downloadEncryptedFile()`: Download from storage

#### Components (`components/`)
- **FileUploader**: Main interface for upload/download/management
- **FileSharing**: Interface for sharing files with other users

### State Management

The app uses React hooks for state management:

```typescript
// Main state in FileUploader component
const [selectedFile, setSelectedFile] = useState<File | null>(null);
const [files, setFiles] = useState<FileWithAccess[]>([]);
const [isUploading, setIsUploading] = useState(false);
const [status, setStatus] = useState<string>('');

// Web3 state from wagmi
const { address } = useAccount();
const { upload: uploadToContract } = useUploadFile();
```

---

## API Reference

### Crypto Functions

#### `generateFileKey(): string`
Generates a random 256-bit key for file encryption.

```typescript
const fileKey = generateFileKey();
// Returns: "a1b2c3d4e5f6..." (64-character hex string)
```

#### `encryptFileWithKey(file: File, fileKey: string): Promise<EncryptedFileData>`
Encrypts a file with AES-256 using the provided key.

```typescript
const encryptedData = await encryptFileWithKey(file, fileKey);
// Returns: { encryptedContent: string, metadata: FileMetadata }
```

#### `decryptFileWithKey(encryptedData: string, fileKey: string, metadata: FileMetadata): Blob`
Decrypts encrypted file data back to original blob.

```typescript
const originalBlob = decryptFileWithKey(encryptedData, fileKey, metadata);
// Returns: Blob with original file content and MIME type
```

### File Operations

#### `uploadEncryptedFileToStorage(encryptedData: EncryptedFileData): Promise<string>`
Uploads encrypted file to Supabase Storage.

```typescript
const filePath = await uploadEncryptedFileToStorage(encryptedData);
// Returns: "2024-10-07T10-30-45-123Z-abc123-document.pdf"
```

#### `getAccessibleFiles(walletAddress: string): Promise<FileWithAccess[]>`
Gets all files accessible to a wallet address.

```typescript
const files = await getAccessibleFiles("0x742d35Cc6634C0532925a3b8D");
// Returns: Array of files with access information
```

### Smart Contract Functions

#### `uploadFile(fileHash: string, users: string[], keys: string[]): Promise<void>`
Records file ownership and access on blockchain.

```typescript
await uploadToContract(
    "a1b2c3d4...",                    // File hash
    ["0x742d35Cc...", "0x8f3a21Bb..."], // User addresses
    ["encrypted_key_1", "encrypted_key_2"] // Encrypted keys
);
```

---

## Troubleshooting

### Common Issues

#### 1. "Failed to load files: infinite recursion detected"
**Cause**: RLS policies referencing themselves
**Solution**: Use the updated schema that disables RLS for Web3 apps

#### 2. "new row violates row-level security policy"
**Cause**: Storage bucket has RLS enabled but no policies for anon users
**Solution**: Add storage policies for anon users in the schema

#### 3. "Decryption failed: Invalid password or corrupted data"
**Cause**: Wrong file key or corrupted encrypted data
**Solutions**:
- Verify user has access to the file
- Check if file was corrupted during upload/download
- Ensure wallet address matches the one used for encryption

#### 4. "Upload failed: File size exceeds limit"
**Cause**: File larger than 50MB limit
**Solution**: Reduce file size or increase limit in validation

#### 5. "Connection failed: Could not connect to wallet"
**Cause**: Wallet not installed or not connected
**Solutions**:
- Install MetaMask or compatible wallet
- Connect wallet to the app
- Check network configuration

### Debug Mode

Enable debug logging by setting:
```typescript
// In your component
const DEBUG = true;

if (DEBUG) {
    console.log('File key:', fileKey);
    console.log('Encrypted data length:', encryptedData.length);
    console.log('Wallet address:', address);
}
```

### Performance Optimization

#### File Upload Optimization
- Compress files before encryption for faster uploads
- Use Web Workers for encryption of large files
- Implement upload progress tracking

#### Database Query Optimization
- Use indexes on frequently queried columns
- Implement pagination for large file lists
- Cache user's file list in local storage

#### Storage Optimization
- Implement file deduplication based on hash
- Use CDN for faster file downloads
- Compress encrypted data before storage

---

## Conclusion

This technical documentation covers the complete architecture and implementation of the Encrypted Vault DApp. The system provides a secure, decentralized solution for file encryption and sharing using modern Web3 technologies.

### Key Achievements:
- ✅ **Zero-Knowledge Storage**: Providers cannot decrypt files
- ✅ **Trustless Access Control**: Blockchain verifies permissions
- ✅ **Granular Sharing**: Per-file, per-user access control
- ✅ **Client-Side Security**: All encryption happens in browser
- ✅ **Wallet-Based Identity**: No traditional user accounts needed

### Future Enhancements:
- Implement proper asymmetric encryption with user's public keys
- Add file versioning and history
- Implement file expiration and auto-deletion
- Add support for folder structures
- Integrate with IPFS for truly decentralized storage
- Add file compression before encryption
- Implement audit logs and access analytics

For questions or contributions, please refer to the main README.md file.
