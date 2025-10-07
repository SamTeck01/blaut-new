# 🏗️ Centralized Architecture Guide

## Overview

The business logic has been extracted from UI components into reusable hooks, making it framework-agnostic and highly maintainable.

## 📁 New Architecture Structure

```
src/lib/hooks/
├── useFileUpload.ts      # File upload logic
├── useFileManager.ts     # File management (list, download, delete)
├── useFileSharing.ts     # File sharing logic
├── useEncryptedVault.ts  # Master hook combining all functionality
└── index.ts              # Export all hooks
```

## 🎯 Benefits

### ✅ **Separation of Concerns**
- **Business Logic**: Centralized in hooks
- **UI Logic**: Only in components
- **State Management**: Handled by hooks

### ✅ **Reusability**
- Use with React, Vue, Angular, or any framework
- Same logic, different UI implementations
- Easy to test business logic independently

### ✅ **Maintainability**
- Single source of truth for each feature
- Easy to update logic without touching UI
- Clear interfaces between layers

## 🚀 Usage Examples

### 1. **Master Hook (Recommended)**

```typescript
import { useEncryptedVault } from '../lib/hooks';

const MyComponent = () => {
  const vault = useEncryptedVault();
  
  // Upload a file
  const handleUpload = async (file: File) => {
    const fileId = await vault.upload.uploadFile(file);
    if (fileId) {
      vault.files.refresh(); // Refresh file list
    }
  };
  
  // Download a file
  const handleDownload = async (file: any) => {
    await vault.download.downloadFile(file);
  };
  
  // Share a file
  const handleShare = async (file: any, userAddress: string) => {
    const success = await vault.sharing.shareFile(file, userAddress);
    if (success) {
      vault.files.refresh(); // Refresh to show updated sharing
    }
  };
  
  return (
    <div>
      {/* Your UI here */}
      <p>Files: {vault.files.list.length}</p>
      <p>Upload Progress: {vault.upload.state.progress}%</p>
      <p>Download Status: {vault.download.state.progress}</p>
    </div>
  );
};
```

### 2. **Individual Hooks (Granular Control)**

```typescript
import { useFileUpload, useFileManager } from '../lib/hooks';

const UploadOnlyComponent = () => {
  const { uploadFile, uploadState, isUploading } = useFileUpload();
  const { files, refreshFiles } = useFileManager();
  
  const handleUpload = async (file: File) => {
    const fileId = await uploadFile(file);
    if (fileId) refreshFiles();
  };
  
  return (
    <div>
      {/* Upload-focused UI */}
    </div>
  );
};
```

### 3. **Different UI Frameworks**

#### **React Native Example**
```typescript
import { useEncryptedVault } from '../lib/hooks';
import { View, Text, TouchableOpacity } from 'react-native';

const MobileFileManager = () => {
  const vault = useEncryptedVault();
  
  return (
    <View>
      <Text>Files: {vault.files.list.length}</Text>
      <TouchableOpacity onPress={() => vault.files.refresh()}>
        <Text>Refresh Files</Text>
      </TouchableOpacity>
    </View>
  );
};
```

#### **Vue.js Example**
```vue
<template>
  <div>
    <p>Files: {{ files.length }}</p>
    <button @click="refreshFiles">Refresh</button>
  </div>
</template>

<script setup>
import { useEncryptedVault } from '../lib/hooks';

const vault = useEncryptedVault();
const { files, refreshFiles } = vault.files;
</script>
```

## 🔧 Hook APIs

### **useEncryptedVault() - Master Hook**

```typescript
const vault = useEncryptedVault();

// Upload functionality
vault.upload.uploadFile(file: File) => Promise<string | null>
vault.upload.state => { step: string, progress: number, error: string | null, success: boolean }
vault.upload.reset() => void
vault.upload.isUploading => boolean

// File management
vault.files.list => FileWithAccess[]
vault.files.isLoading => boolean
vault.files.error => string | null
vault.files.refresh() => void
vault.files.load() => void

// Download functionality
vault.download.downloadFile(file: FileWithAccess) => Promise<boolean>
vault.download.state => { isDownloading: boolean, progress: string, error: string | null }
vault.download.reset() => void

// Delete functionality
vault.delete.deleteFile(file: FileWithAccess) => Promise<boolean>

// Sharing functionality
vault.sharing.shareFile(file: FileWithAccess, userAddress: string) => Promise<boolean>
vault.sharing.state => { isSharing: boolean, progress: string, error: string | null, success: boolean }
vault.sharing.reset() => void
vault.sharing.validateAddress(address: string) => { isValid: boolean, message: string }
```

### **Individual Hook APIs**

#### **useFileUpload()**
```typescript
const { uploadFile, uploadState, resetUpload, isUploading } = useFileUpload();
```

#### **useFileManager()**
```typescript
const { 
  files, isLoading, error, lastRefresh,
  downloadState, 
  loadFiles, downloadFile, deleteFile, refreshFiles,
  resetDownloadState 
} = useFileManager();
```

#### **useFileSharing()**
```typescript
const { 
  sharingState, 
  shareFile, validateAddress, checkExistingAccess, resetSharingState,
  isSharing 
} = useFileSharing();
```

## 🎨 UI Implementation Examples

### **Minimal Upload Component**
```typescript
const SimpleUploader = () => {
  const { uploadFile, uploadState } = useFileUpload();
  const [file, setFile] = useState<File | null>(null);
  
  return (
    <div>
      <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button onClick={() => file && uploadFile(file)} disabled={uploadState.isUploading}>
        {uploadState.isUploading ? uploadState.step : 'Upload'}
      </button>
      {uploadState.error && <p style={{color: 'red'}}>{uploadState.error}</p>}
    </div>
  );
};
```

### **File List Component**
```typescript
const FileList = () => {
  const { files, isLoading, downloadFile } = useFileManager();
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      {files.map(file => (
        <div key={file.id}>
          <span>{file.file_name}</span>
          <button onClick={() => downloadFile(file)}>Download</button>
        </div>
      ))}
    </div>
  );
};
```

### **Dashboard Component**
```typescript
const Dashboard = () => {
  const vault = useEncryptedVault();
  
  return (
    <div>
      <h1>My Encrypted Vault</h1>
      <p>Total Files: {vault.files.list.length}</p>
      
      {vault.upload.isUploading && (
        <div>Uploading: {vault.upload.state.progress}%</div>
      )}
      
      {vault.download.state.isDownloading && (
        <div>Downloading: {vault.download.state.progress}</div>
      )}
      
      <button onClick={vault.files.refresh}>Refresh Files</button>
    </div>
  );
};
```

## 🔄 Migration Guide

### **Before (Monolithic Component)**
```typescript
// All logic mixed with UI in one component
const FileUploader = () => {
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  // ... 200+ lines of mixed logic and UI
};
```

### **After (Separated Architecture)**
```typescript
// Clean separation
const FileUploader = () => {
  const vault = useEncryptedVault(); // All logic in hooks
  
  // Only UI logic here
  return (
    <div>
      {/* Clean, focused UI */}
    </div>
  );
};
```

## 🧪 Testing Benefits

### **Business Logic Testing**
```typescript
// Test hooks independently
import { renderHook } from '@testing-library/react-hooks';
import { useFileUpload } from '../lib/hooks';

test('should upload file successfully', async () => {
  const { result } = renderHook(() => useFileUpload());
  // Test business logic without UI
});
```

### **UI Testing**
```typescript
// Test UI behavior separately
import { render } from '@testing-library/react';
import { FileUploader } from '../components';

test('should render upload button', () => {
  render(<FileUploader />);
  // Test UI without business logic complexity
});
```

## 🚀 Next Steps

1. **Replace existing components** with hook-based versions
2. **Create different UI variants** using the same hooks
3. **Add new features** by extending hooks, not components
4. **Test business logic** independently of UI
5. **Build mobile app** using the same hooks with React Native

This architecture makes your codebase more maintainable, testable, and reusable across different platforms and UI frameworks! 🎉
