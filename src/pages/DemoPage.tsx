import { useState } from 'react';
import { Upload01Icon, Download01Icon, Delete02Icon, Share08Icon, File01Icon, LockIcon, CheckmarkCircle02Icon, AlertCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';

/**
 * DEMO PAGE - For UI development only
 * No backend, no API keys, no wallet needed
 * Just pure frontend work
 */

interface MockFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  isOwner: boolean;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const DemoPage = () => {
  const [files, setFiles] = useState<MockFile[]>([
    {
      id: '1',
      name: 'Contract_Agreement.pdf',
      size: 2457600,
      type: 'application/pdf',
      uploadedAt: '2 days ago',
      isOwner: true,
    },
    {
      id: '2',
      name: 'Team_Photo.jpg',
      size: 5242880,
      type: 'image/jpeg',
      uploadedAt: '5 days ago',
      isOwner: true,
    },
    {
      id: '3',
      name: 'Shared_Document.docx',
      size: 1048576,
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      uploadedAt: '1 week ago',
      isOwner: false,
    },
  ]);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSelectedFile(file || null);
  };

  const handleUpload = () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          
          // Add file to list
          const newFile: MockFile = {
            id: Date.now().toString(),
            name: selectedFile.name,
            size: selectedFile.size,
            type: selectedFile.type,
            uploadedAt: 'Just now',
            isOwner: true,
          };
          setFiles([newFile, ...files]);
          setSelectedFile(null);
          setShowSuccess(true);
          
          // Reset file input
          const input = document.getElementById('file-input') as HTMLInputElement;
          if (input) input.value = '';
          
          setTimeout(() => setShowSuccess(false), 3000);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleDownload = (file: MockFile) => {
    alert(`Downloading: ${file.name}\n\nIn production, this would decrypt and download the file.`);
  };

  const handleDelete = (fileId: string) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      setFiles(files.filter(f => f.id !== fileId));
    }
  };

  const handleShare = (file: MockFile) => {
    const address = prompt('Enter wallet address to share with:');
    if (address) {
      alert(`File "${file.name}" shared with ${address.slice(0, 6)}...${address.slice(-4)}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Icon icon={LockIcon} className="w-6 h-6 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">BLAUT - UI Demo</h1>
            </div>
            <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              Demo Mode - No Backend Needed
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-3 mb-6">
            <Icon icon={Upload01Icon} className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-800">Upload & Encrypt File</h2>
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
                disabled={isUploading}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
              />
              {selectedFile && (
                <p className="text-sm text-gray-600 mt-2">
                  Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {isUploading ? 'Uploading...' : 'Upload & Encrypt File'}
            </button>

            {/* Upload Progress */}
            {isUploading && (
              <div className="bg-blue-50 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-700">
                    Encrypting and uploading...
                  </span>
                  <span className="text-sm text-blue-600">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Success Message */}
            {showSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-center gap-2">
                <Icon icon={CheckmarkCircle02Icon} className="w-4 h-4" />
                File uploaded successfully!
              </div>
            )}
          </div>
        </div>

        {/* Files List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-3 mb-6">
            <Icon icon={File01Icon} className="w-6 h-6 text-gray-700" />
            <h2 className="text-2xl font-bold text-gray-800">Your Files</h2>
          </div>

          {files.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No files uploaded yet.</p>
              <p className="text-sm">Upload your first file above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{file.name}</h4>
                      <div className="text-sm text-gray-500 mt-1">
                        <span>{formatFileSize(file.size)}</span>
                        <span className="mx-2">•</span>
                        <span>{file.uploadedAt}</span>
                      </div>
                      {!file.isOwner && (
                        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mt-2">
                          Shared with you
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleDownload(file)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                      >
                        <Icon icon={Download01Icon} className="w-4 h-4" />
                        Download
                      </button>

                      {file.isOwner && (
                        <>
                          <button
                            onClick={() => handleShare(file)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                          >
                            <Icon icon={Share08Icon} className="w-4 h-4" />
                            Share
                          </button>
                          <button
                            onClick={() => handleDelete(file.id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                          >
                            <Icon icon={Delete02Icon} className="w-4 h-4" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Icon icon={AlertCircleIcon} className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">This is a demo page for UI development</p>
              <p>
                All data is fake and stored in browser memory. Perfect for designing and testing UI components
                without needing backend setup. When your backend dev is ready, you can switch to the real
                dashboard at <code className="bg-blue-100 px-1 rounded">/dashboard</code>.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
