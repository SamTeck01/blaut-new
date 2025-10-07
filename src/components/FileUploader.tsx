import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { useEncryptedVault } from '../lib/hooks';
import {
  Upload,
  Download,
  Trash2,
  RefreshCw,
  Lock,
  File,
  AlertCircle,
  CheckCircle,
  Loader2,
} from 'lucide-react';

// Simple utility function
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const FileUploader: React.FC = () => {
  const { address } = useAccount();
  const vault = useEncryptedVault();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSelectedFile(file || null);
    vault.upload.reset(); // Reset any previous upload state
  };

  // Handle file upload
  const handleUpload = async () => {
    if (!selectedFile) return;

    const fileId = await vault.upload.uploadFile(selectedFile);
    if (fileId) {
      setSelectedFile(null);
      vault.files.refresh(); // Refresh file list

      // Reset file input
      const fileInput = document.getElementById(
        'file-input'
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }
  };

  // Handle file download
  const handleDownload = async (file: any) => {
    await vault.download.downloadFile(file);
  };

  // Handle file delete
  const handleDelete = async (file: any) => {
    if (
      window.confirm(`Are you sure you want to delete "${file.file_name}"?`)
    ) {
      await vault.delete.deleteFile(file);
    }
  };

  // Show wallet connection prompt if not connected
  if (!address) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Connect Your Wallet
          </h2>
          <p className="text-gray-600">
            Please connect your wallet to access the encrypted file vault.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-3 mb-6">
          <Lock className="w-8 h-8 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">
            Encrypted File Vault
          </h2>
        </div>

        {/* Upload Section */}
        <div className="border-b pb-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Upload className="w-5 h-5 text-gray-700" />
            <h3 className="text-lg font-semibold text-gray-700">
              Upload & Encrypt File
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select File (Max 50MB)
              </label>
              <input
                id="file-input"
                type="file"
                onChange={handleFileSelect}
                disabled={vault.upload.isUploading}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
              />
              {selectedFile && (
                <p className="text-sm text-gray-600 mt-2">
                  Selected: {selectedFile.name} (
                  {formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <button
              onClick={handleUpload}
              disabled={!selectedFile || vault.upload.isUploading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {vault.upload.isUploading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Upload & Encrypt File
                </div>
              )}
            </button>

            {/* Upload Progress */}
            {vault.upload.isUploading && (
              <div className="bg-blue-50 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-700">
                    {vault.upload.state.step}
                  </span>
                  <span className="text-sm text-blue-600">
                    {vault.upload.state.progress}%
                  </span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${vault.upload.state.progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Upload Status */}
            {vault.upload.state.error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {vault.upload.state.error}
              </div>
            )}

            {vault.upload.state.success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                {vault.upload.state.step}
              </div>
            )}
          </div>
        </div>

        {/* Files List Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <File className="w-5 h-5 text-gray-700" />
              <h3 className="text-lg font-semibold text-gray-700">
                Your Files
              </h3>
            </div>
            <button
              onClick={vault.files.refresh}
              disabled={vault.files.isLoading}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm"
            >
              {vault.files.isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </div>
              )}
            </button>
          </div>

          {vault.files.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {vault.files.error}
            </div>
          )}

          {vault.files.list.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No files uploaded yet.</p>
              <p className="text-sm">Upload your first encrypted file above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {vault.files.list.map((file) => (
                <div
                  key={file.id}
                  className="border rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {file.file_name}
                      </h4>
                      <div className="text-sm text-gray-500 mt-1">
                        <span>{formatFileSize(file.file_size)}</span>
                        <span className="mx-2">•</span>
                        <span>{file.file_type}</span>
                        <span className="mx-2">•</span>
                        <span>
                          {new Date(file.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {file.access_type === 'shared' && (
                        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mt-2">
                          Shared with you
                        </span>
                      )}
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleDownload(file)}
                        disabled={vault.download.state.isDownloading}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm disabled:bg-gray-400"
                      >
                        {vault.download.state.isDownloading ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Downloading...
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Download className="w-4 h-4" />
                            Download
                          </div>
                        )}
                      </button>

                      {file.access_type === 'owner' && (
                        <button
                          onClick={() => handleDelete(file)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Download Status */}
          {vault.download.state.isDownloading && (
            <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {vault.download.state.progress}
            </div>
          )}

          {vault.download.state.error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {vault.download.state.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
