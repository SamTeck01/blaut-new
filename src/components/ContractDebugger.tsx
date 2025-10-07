import React, { useState } from 'react';
import { useAccount, useReadContract, useChainId, useBalance } from 'wagmi';
import { abi } from '../constant';
import {
  Search,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Settings,
} from 'lucide-react';

const CONTRACT_ADDRESS = '0xDbf683f28336e0F96870151A6Bb63b6A8533a5bd' as const;

export const ContractDebugger: React.FC = () => {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [testFileId, setTestFileId] = useState<number>(0);

  // Get wallet balance
  const { data: balance } = useBalance({
    address: address,
  });

  // Test contract read functions
  const {
    data: fileCount,
    error: fileCountError,
    isLoading: fileCountLoading,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'fileCount',
  });

  const {
    data: fileData,
    error: fileError,
    isLoading: fileLoading,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'files',
    args: [BigInt(testFileId)],
  });

  const {
    data: getFileData,
    error: getFileError,
    isLoading: getFileLoading,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'getFile',
    args: [BigInt(testFileId)],
  });

  const getChainName = (chainId: number) => {
    switch (chainId) {
      case 1:
        return 'Ethereum Mainnet';
      case 11155111:
        return 'Sepolia Testnet';
      case 8453:
        return 'Base Mainnet';
      case 84532:
        return 'Base Sepolia';
      default:
        return `Unknown Chain (${chainId})`;
    }
  };

  const getExplorerUrl = (chainId: number, address: string) => {
    switch (chainId) {
      case 1:
        return `https://etherscan.io/address/${address}`;
      case 11155111:
        return `https://sepolia.etherscan.io/address/${address}`;
      case 8453:
        return `https://basescan.org/address/${address}`;
      case 84532:
        return `https://sepolia.basescan.org/address/${address}`;
      default:
        return null;
    }
  };

  const explorerUrl = getExplorerUrl(chainId, CONTRACT_ADDRESS);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <Search className="w-8 h-8 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">
          Smart Contract Debugger
        </h2>
      </div>

      {/* Connection Status */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <Settings className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-semibold">Connection Status</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p>
              <strong>Wallet Connected:</strong>
              <span
                className={`ml-2 px-2 py-1 rounded text-sm ${
                  isConnected
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {isConnected ? (
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Yes
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    No
                  </div>
                )}
              </span>
            </p>
            <p>
              <strong>Wallet Address:</strong>
              <span className="ml-2 font-mono text-sm">
                {address || 'Not connected'}
              </span>
            </p>
            <p>
              <strong>Balance:</strong>
              <span className="ml-2">
                {balance
                  ? `${balance.formatted} ${balance.symbol}`
                  : 'Loading...'}
              </span>
            </p>
          </div>
          <div>
            <p>
              <strong>Chain:</strong>
              <span className="ml-2">{getChainName(chainId)}</span>
            </p>
            <p>
              <strong>Chain ID:</strong>
              <span className="ml-2">{chainId}</span>
            </p>
            <p>
              <strong>Contract Address:</strong>
              <span className="ml-2 font-mono text-sm">{CONTRACT_ADDRESS}</span>
            </p>
          </div>
        </div>

        {explorerUrl && (
          <div className="mt-3">
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                View Contract on Explorer
              </div>
            </a>
          </div>
        )}
      </div>

      {/* Contract Tests */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <Settings className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-semibold">Contract Function Tests</h3>
        </div>

        {/* File Count Test */}
        <div className="mb-4 p-3 border rounded">
          <div className="flex items-center gap-2 mb-2">
            <Settings className="w-4 h-4" />
            <h4 className="font-medium">File Count Test</h4>
          </div>
          {fileCountLoading && <p className="text-blue-600">Loading...</p>}
          {fileCountError && (
            <div className="text-red-600">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <p>
                  <strong>Error:</strong> {fileCountError.message}
                </p>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer">Show Details</summary>
                <pre className="mt-2 p-2 bg-red-50 text-xs overflow-auto">
                  {JSON.stringify(fileCountError, null, 2)}
                </pre>
              </details>
            </div>
          )}
          {fileCount !== undefined && fileCount !== null && (
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <p className="text-green-600">
                <strong>Success:</strong> File count = {String(fileCount)}
              </p>
            </div>
          )}
        </div>

        {/* File Data Test */}
        <div className="mb-4 p-3 border rounded">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-medium">File Data Test</h4>
          </div>
          <div className="mb-2">
            <label className="block text-sm font-medium mb-1">
              Test File ID:
            </label>
            <input
              type="number"
              value={testFileId}
              onChange={(e) => setTestFileId(parseInt(e.target.value) || 0)}
              className={`w-20 px-2 py-1 border rounded ${
                fileError
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              min="0"
            />
          </div>

          {fileLoading && <p className="text-blue-600">Loading...</p>}
          {fileError && (
            <div className="text-red-600">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <p>
                  <strong>Error:</strong> {String(fileError.message)}
                </p>
              </div>
            </div>
          )}
          {Array.isArray(fileData) && fileData.length >= 2 && (
            <div className="text-green-600">
              <p>
                <strong>✅ Success:</strong>
              </p>
              <ul className="ml-4 mt-1">
                <li>
                  <strong>Owner:</strong> {String(fileData[0])}
                </li>
                <li>
                  <strong>File Hash:</strong> {String(fileData[1])}
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Get File Test */}
        <div className="mb-4 p-3 border rounded">
          <div className="flex items-center gap-2 mb-2">
            <Search className="w-4 h-4" />
            <h4 className="font-medium">Get File Test</h4>
          </div>
          {getFileLoading && <p className="text-blue-600">Loading...</p>}
          {getFileError && (
            <div className="text-red-600">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <p>
                  <strong>Error:</strong> {String(getFileError.message)}
                </p>
              </div>
            </div>
          )}
          {getFileData &&
            Array.isArray(getFileData) &&
            getFileData.length >= 2 && (
              <div className="text-green-600">
                <p>
                  <strong>✅ Success:</strong>
                </p>
                <ul className="ml-4 mt-1">
                  <li>
                    <strong>Data 1:</strong> {String(getFileData[0])}
                  </li>
                  <li>
                    <strong>Data 2:</strong> {String(getFileData[1])}
                  </li>
                </ul>
              </div>
            )}
        </div>
      </div>

      {/* Troubleshooting Guide */}
      <div className="p-4 bg-yellow-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">🛠️ Troubleshooting Guide</h3>

        <div className="space-y-3">
          <div>
            <h4 className="font-medium text-red-600">
              ❌ If you see "Contract not found" or similar errors:
            </h4>
            <ul className="ml-4 mt-1 space-y-1 text-sm">
              <li>• Contract might not be deployed on the current network</li>
              <li>• Wrong contract address</li>
              <li>• Network mismatch (check if you're on the right chain)</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-orange-600">
              ⚠️ If fileCount returns 0:
            </h4>
            <ul className="ml-4 mt-1 space-y-1 text-sm">
              <li>
                • Contract is deployed but no files have been uploaded yet
              </li>
              <li>• This is normal for a fresh deployment</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-green-600">
              ✅ If fileCount returns a number &gt; 0:
            </h4>
            <ul className="ml-4 mt-1 space-y-1 text-sm">
              <li>• Contract is working correctly</li>
              <li>• Files have been uploaded successfully</li>
              <li>• Try different file IDs (0 to fileCount-1)</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-blue-600">🔧 Next Steps:</h4>
            <ul className="ml-4 mt-1 space-y-1 text-sm">
              <li>• Check the blockchain explorer link above</li>
              <li>• Verify contract deployment and transactions</li>
              <li>• Try switching networks if needed</li>
              <li>• Check if you have enough gas for transactions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
