# 🔐 Encrypted Vault DApp

A decentralized file encryption and sharing application built with React, TypeScript, Web3, and blockchain technology. This DApp implements a sophisticated 3-layer architecture for secure, trustless file storage and sharing.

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

Run the SQL schema in your Supabase SQL Editor:

```bash
# The schema file is provided: supabase-schema.sql
# Copy and paste the contents into Supabase SQL Editor
```

**Key Tables Created:**
- `files` - File metadata and storage paths
- `file_access` - Encrypted keys for each user per file
- Views and functions for easy querying

### **4. Supabase Storage Setup**

Create a storage bucket:
- **Name**: `secure-files`
- **Public**: No (private bucket)
- **File size limit**: 50MB

### **5. Smart Contract**

The smart contract is already deployed at:
- **Address**: `0xDbf683f28336e0F96870151A6Bb63b6A8533a5bd`
- **Networks**: Base, Mainnet, Sepolia
- **ABI**: Available in `src/constant/abi.ts`

### **6. Start Development**
```bash
npm run dev
```

## 🎯 Features

### **🔒 File Upload & Encryption**
- Drag-and-drop file selection
- Client-side AES-256 encryption
- Automatic key generation per file
- Blockchain ownership recording
- Real-time upload progress

### **🤝 File Sharing**
- Share files with any wallet address
- Granular access control
- View who has access to each file
- Revoke access anytime
- Trustless permission verification

### **📥 File Download & Decryption**
- Access files you own or have been shared
- Automatic decryption with wallet keys
- Original file restoration
- Access verification via blockchain

### **📁 File Management**
- View all accessible files
- Distinguish between owned and shared files
- Delete files you own
- See file metadata and sharing info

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
│   ├── FileUploader.tsx # Main file management interface
│   └── FileSharing.tsx  # File sharing component
├── lib/
│   ├── crypto.ts        # Encryption/decryption functions
│   ├── hooks/           # Custom React hooks
│   └── supabase.ts      # Supabase client
├── utils/
│   └── file.ts          # File operations and database queries
├── constant/
│   └── abi.ts           # Smart contract ABI
└── wagmi.ts             # Web3 configuration
```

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
