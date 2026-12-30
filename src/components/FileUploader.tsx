import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useFileUpload, useFileManager } from '../lib/hooks';
import {
  Upload01Icon,
  Download01Icon,
  Delete02Icon,
  Loading03Icon,
  LockIcon,
  File01Icon,
  AlertCircleIcon,
  CheckmarkCircle02Icon
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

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
  const { uploadFile, uploadState, resetUpload } = useFileUpload();
  const { 
    files, 
    isLoading, 
    error, 
    refreshFiles, 
    downloadFile, 
    deleteFile,
    downloadState 
  } = useFileManager();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSelectedFile(file || null);
    resetUpload(); // Reset any previous upload state
  };

  // Handle file upload
  const handleUpload = async () => {
    if (!selectedFile) return;

    const fileId = await uploadFile(selectedFile);
    if (fileId) {
      setSelectedFile(null);
      refreshFiles(); // Refresh file list

      // Reset file input
      const fileInput = document.getElementById(
        'file-input'
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }
  };

  // Handle file download
  const handleDownload = async (file: any) => {
    await downloadFile(file);
  };

  // Handle file delete
  const handleDelete = async (file: any) => {
    if (
      window.confirm(`Are you sure you want to delete "${file.file_name}"?`)
    ) {
      await deleteFile(file);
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
          <Icon icon={LockIcon} className="w-8 h-8 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">
            Encrypted File Vault
          </h2>
        </div>

        {/* Upload Section */}
        <div className="border-b pb-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Icon icon={Upload01Icon} className="w-5 h-5 text-gray-700" />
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
                disabled={uploadState.isUploading}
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
              disabled={!selectedFile || uploadState.isUploading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {uploadState.isUploading ? (
                <div className="flex items-center gap-2">
                  <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                  Uploading...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Icon icon={Upload01Icon} className="w-4 h-4" />
                  Upload & Encrypt File
                </div>
              )}
            </button>

            {/* Upload Progress */}
            {uploadState.isUploading && (
              <div className="bg-blue-50 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-700">
                    {uploadState.step}
                  </span>
                  <span className="text-sm text-blue-600">
                    {uploadState.progress}%
                  </span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadState.progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Upload Status */}
            {uploadState.error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center gap-2">
                <Icon icon={AlertCircleIcon} className="w-4 h-4" />
                {uploadState.error}
              </div>
            )}

            {uploadState.success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-center gap-2">
                <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
                {uploadState.step}
              </div>
            )}
          </div>
        </div>

        {/* Files List Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Icon icon={File01Icon} className="w-5 h-5 text-gray-700" />
              <h3 className="text-lg font-semibold text-gray-700">
                Your Files
              </h3>
            </div>
            <button
              onClick={refreshFiles}
              disabled={isLoading}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                  Loading...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Icon icon={Loading03Icon} className="w-4 h-4" />
                  Refresh
                </div>
              )}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
              <Icon icon={AlertCircleIcon} className="w-4 h-4" />
              {error}
            </div>
          )}

          {files.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No files uploaded yet.</p>
              <p className="text-sm">Upload your first encrypted file above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {files.map((file) => (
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
                        disabled={downloadState.isDownloading}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm disabled:bg-gray-400"
                      >
                        {downloadState.isDownloading ? (
                          <div className="flex items-center gap-2">
                            <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
                            Downloading...
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Icon icon={Download01Icon} className="w-4 h-4" />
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
                            <Icon icon={Delete02Icon} className="w-4 h-4" />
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
          {downloadState.isDownloading && (
            <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded flex items-center gap-2">
              <Icon icon={Loading03Icon} className="w-4 h-4 animate-spin" />
              {downloadState.progress}
            </div>
          )}

          {downloadState.error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center gap-2">
              <Icon icon={AlertCircleIcon} className="w-4 h-4" />
              {downloadState.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
