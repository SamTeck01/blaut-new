# 🔐 Blaut - Decentralized Encrypted Storage Platform

A comprehensive decentralized file encryption and sharing application built with React, TypeScript, Web3, and blockchain technology. Blaut implements a sophisticated 3-layer architecture for secure, trustless file storage with advanced features including folder organization, emergency access protocols, and V2 smart contract integration.

## 🏗️ Architecture Overview

### **The 3-Layer System**

| Layer | Purpose | What's Stored |
|-------|---------|---------------|
| **🧠 Blockchain (Smart Contract)** | Proves who owns a file and who has access | File ID, uploader address, and access list (wallet addresses) |
| **💾 Supabase Storage** | Stores the actual encrypted file | The encrypted version of the file itself |
| **🗃️ Supabase Database (Table)** | Metadata for the file | File path, encrypted key, access list, etc. |

### **🔑 Key Security Features**

- **Symmetric File Encryption**: Each file gets a unique AES key for encryption
- **Asymmetric Key Management**: File keys are encrypted with each user's wallet address
- **Blockchain Access Control**: Smart contract verifies who can access files
- **Zero-Knowledge Storage**: Storage providers can't decrypt files without wallet keys
- **Trustless Sharing**: Add/remove access without central authority

## 🚀 How It Works

### **📤 Upload Process (Alice uploads a file)**

1. **Generate File Key**: Create random symmetric key for this file
2. **Encrypt File**: Encrypt file content with the File Key using AES
3. **Upload to Storage**: Store encrypted file in Supabase Storage
4. **Encrypt Key for Alice**: Encrypt File Key with Alice's wallet address
5. **Save Metadata**: Store file info and encrypted key in Supabase Database
6. **Record on Blockchain**: Call smart contract to record ownership and access

### **🤝 Share Process (Alice shares with Bob)**

1. **Decrypt File Key**: Alice decrypts the File Key with her wallet
2. **Re-encrypt for Bob**: Encrypt same File Key with Bob's wallet address
3. **Update Database**: Add Bob's encrypted key to database
4. **Update Blockchain**: Add Bob to access list on smart contract

### **📥 Download Process (Bob downloads file)**

1. **Check Blockchain**: Verify Bob has access permission
2. **Get Encrypted Key**: Retrieve Bob's version of encrypted File Key
3. **Decrypt File Key**: Use Bob's wallet to decrypt the File Key
4. **Download File**: Get encrypted file from Supabase Storage
5. **Decrypt File**: Use File Key to decrypt and restore original file

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Web3**: Wagmi + RainbowKit
- **Blockchain**: Ethereum (Base, Mainnet, Sepolia)
- **Storage**: Supabase Storage + Database
- **Encryption**: CryptoJS (AES-256)

## 📦 Installation & Setup

### **1. Clone and Install**
```bash
git clone <repository-url>
cd blaut
npm install
```

### **2. Environment Configuration**
```bash
cp .env.example .env
```

Fill in your environment variables:
```env
VITE_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_WALLET_CONNECT_ID=your_wallet_connect_project_id
```

### **3. Supabase Database Setup**

**Single Script Setup** - Run one file and you're done!

```bash
# Copy and paste supabase-complete-schema.sql into Supabase SQL Editor
# This single script sets up everything you need
```

**What gets created:**
- **Tables**: `files`, `file_access`, `folders`, `folder_access`
- **Functions**: File and folder query functions
- **Storage**: `secure-files` bucket with proper policies
- **Security**: Web3-compatible permissions
- **Indexes**: Optimized for performance

**Alternative**: Legacy two-file setup still available
- `supabase-schema.sql` (core) + `supabase-folders-schema.sql` (extension)
- Use only if you need to understand the separation

### **4. Smart Contract V2**

The enhanced V2 smart contract is deployed at:
- **Address**: `0xB384f51DCDcE53964a7ed78098d8773751B98411`
- **Networks**: Base, Mainnet, Sepolia
- **ABI**: Available in `src/constant/abi.ts`

**V2 Features:**
- File lifecycle management (active, deleted, renamed)
- Emergency access protocols for medical scenarios
- Admin controls and emergency responder management
- Complete audit trail with blockchain events
- Enhanced security and compliance features

### **5. Start Development**
```bash
npm run dev
```

## 🎯 Current Features

### **🔒 Core File Operations**
- **Upload & Encryption**: Drag-and-drop file selection with client-side AES-256 encryption
- **Download & Decryption**: Automatic decryption with wallet keys and original file restoration
- **Delete**: Remove files you own with blockchain verification
- **Rename**: Rename files and folders with permission checks
- **Real-time Progress**: Upload/download progress indicators with error handling

### **📁 Folder Organization**
- **Hierarchical Structure**: Create nested folders with unlimited depth
- **Folder Navigation**: Browse through folder structure with breadcrumb paths
- **Folder Sharing**: Share entire folders with granular permissions (read/write/admin)
- **Folder Management**: Rename, delete, and organize folders

### **🤝 Access Control & Sharing**
- **File Sharing**: Share individual files with any wallet address
- **Folder Sharing**: Share folders with permission levels
- **Access Management**: View and revoke access permissions
- **Shared with Me**: Dedicated page for files/folders shared with you
- **Permission Verification**: Blockchain-based access control

### **🚨 Emergency Access Protocol**
- **Medical Emergency Support**: Special access for emergency responders
- **Emergency Responder Authorization**: Blockchain-verified emergency personnel
- **Audit Trail**: Complete logging of emergency access events
- **Compliance**: NIST/ISO compliant emergency access procedures
- **Time-limited Access**: Emergency access with automatic expiration

### **🎨 User Interface**
- **Multiple Views**: Grid and list view modes for files and folders
- **Dashboard**: Statistics and quick access to recent items
- **Responsive Design**: Mobile-friendly interface
- **Dark/Light Mode**: Theme support
- **Real-time Updates**: Live file and folder updates

## 🔐 Security Model

### **Encryption Flow**
```
Original File → AES Encryption (File Key) → Encrypted File → Supabase Storage
                      ↓
File Key → Wallet Encryption (Per User) → Encrypted Keys → Supabase Database
                      ↓
Access List → Smart Contract → Blockchain (Immutable Record)
```

### **Key Security Properties**
- **End-to-End Encryption**: Files encrypted before leaving your browser
- **Zero-Knowledge Storage**: Supabase can't read your files
- **Decentralized Access**: Blockchain verifies permissions
- **Forward Secrecy**: Each file has unique encryption key
- **Revocable Access**: Remove user access anytime
- **Emergency Protocols**: Secure emergency access with full audit trails

## 🚨 Emergency Access System

### **What is Emergency Access?**
The Emergency Access Protocol is designed for medical and legal scenarios where authorized personnel need immediate access to encrypted files during emergencies. This feature maintains security while enabling life-saving access to critical information.

### **How Emergency Access Works**

#### **1. Emergency Responder Authorization**
- Emergency responders must be pre-authorized on the blockchain
- Authorization is managed by platform administrators
- Each responder has a verified wallet address and credentials
- Authorization can be revoked if needed

#### **2. Emergency Access Request Process**
1. **Emergency Situation**: EMT/Doctor encounters medical emergency
2. **Access Request**: Responder uses Emergency Access interface (`/emergency` route)
3. **Identity Verification**: System verifies responder's blockchain authorization
4. **File Access**: If authorized, responder gains temporary access to patient files
5. **Audit Logging**: All access is logged immutably on blockchain

#### **3. Security Safeguards**
- **Time-Limited Access**: Emergency access expires automatically
- **Audit Trail**: Every emergency access event is recorded on blockchain
- **Role-Based Permissions**: Different emergency roles have different access levels
- **Revocation**: Emergency access can be immediately revoked
- **Compliance**: Meets NIST/ISO standards for emergency data access

### **Use Cases**
- **Medical Emergencies**: EMTs accessing patient medical records
- **Legal Proceedings**: Court-ordered access to evidence files
- **Corporate Incidents**: IT security accessing encrypted company data
- **Family Emergencies**: Authorized family members accessing important documents

### **Compliance Features**
- **HIPAA Compliant**: Meets healthcare data protection requirements
- **SOX Compliant**: Satisfies financial data audit requirements
- **GDPR Compatible**: Respects data protection regulations
- **Immutable Logs**: Blockchain-based audit trails for compliance reporting

## 🎮 Usage Guide

### **Connect Wallet**
1. Click "Connect Wallet" in the header
2. Choose your preferred wallet (MetaMask, WalletConnect, etc.)
3. Approve the connection

### **Upload a File**
1. Click "Select File" and choose your file (max 50MB)
2. Click "🔒 Encrypt & Upload to Blockchain"
3. Approve the blockchain transaction
4. Wait for encryption and upload to complete

### **Share a File**
1. Find your uploaded file in the file list
2. Click on the file to expand sharing options
3. Enter the recipient's wallet address
4. Click "🤝 Grant Access"

### **Download a File**
1. Select a file from the dropdown (owned or shared)
2. Click "🔓 Decrypt & Download"
3. File will be decrypted and downloaded automatically

## 🔧 Development

### **Project Structure**
```
src/
├── components/          # React components
│   ├── DashboardUI.tsx  # Main dashboard interface
│   ├── VaultUI.tsx      # File vault interface
│   ├── SharedWithMe.tsx # Shared files interface
│   ├── FileUploader.tsx # File upload component
│   ├── EmergencyAccess.tsx # Emergency access interface
│   ├── FrequentFolders.tsx # Recent folders component
│   └── modals/          # Modal components
│       ├── RenameModal.tsx
│       └── ShareModal.tsx
├── lib/
│   ├── crypto.ts        # Encryption/decryption functions
│   ├── hooks/           # Custom React hooks
│   │   ├── useFileManager.ts    # File operations hook
│   │   ├── useFileUpload.ts     # Upload functionality
│   │   ├── useFolderManager.ts  # Folder operations
│   │   ├── useContractV2.ts     # V2 contract integration
│   │   └── index.ts             # Hook exports
│   └── supabase.ts      # Supabase client
├── utils/
│   ├── file.ts          # File operations and database queries
│   └── folder.ts        # Folder operations
├── constant/
│   ├── abi.ts           # Smart contract ABI
│   └── index.ts         # Constants
└── wagmi.ts             # Web3 configuration
```

### **Architecture Improvements**
- **Simplified Hook System**: Removed complex wrapper abstractions
- **Direct Hook Usage**: Components use hooks directly for better performance
- **Modular Design**: Separated concerns into focused components
- **Clean Dependencies**: Eliminated circular imports and redundant code

### **Key Functions**
- `encryptFileWithKey()` - Encrypt files with AES
- `decryptFileWithKey()` - Decrypt files with AES
- `encryptKeyForWallet()` - Encrypt file keys for users
- `uploadEncryptedFileToStorage()` - Upload to Supabase
- `getAccessibleFiles()` - Get user's files from database

### **Build for Production**
```bash
npm run build
npm run preview
```

## 🚨 Security Considerations

### **✅ What's Secure**
- Files are encrypted client-side before upload
- Each file has a unique encryption key
- Storage providers cannot decrypt files
- Blockchain verifies access permissions
- Users control their own private keys

### **⚠️ Important Notes**
- **Wallet Security**: Your wallet private key is the master key
- **Key Loss**: Lost wallet = lost access to files (by design)
- **Network Fees**: Blockchain transactions require gas fees
- **File Size**: 50MB limit per file
- **Browser Storage**: No sensitive data stored in browser

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is built on [Vite](https://vitejs.dev) and bootstrapped with [`create-wagmi`](https://github.com/wevm/wagmi/tree/main/packages/create-wagmi).

## ⚠️ Disclaimer

This is a demonstration project showcasing decentralized file encryption and sharing. While it implements strong security practices, always conduct your own security audit before using with sensitive data in production.
