import { useReadContract } from 'wagmi';
import { abi } from '../../constant';

const contractAddress = '0xDbf683f28336e0F96870151A6Bb63b6A8533a5bd' as const;

export const useFileCount = () => {
  return useReadContract({
    address: contractAddress,
    abi,
    functionName: 'fileCount',
  });
};

export const useGetFile = (fileId: number | undefined) => {
  return useReadContract({
    address: contractAddress,
    abi,
    functionName: 'getFile',
    args: fileId !== undefined ? [BigInt(fileId)] : undefined,
    query: {
      enabled: fileId !== undefined,
    },
  });
};

export const useFileInfo = (fileId: number | undefined) => {
  return useReadContract({
    address: contractAddress,
    abi,
    functionName: 'files',
    args: fileId !== undefined ? [BigInt(fileId)] : undefined,
    query: {
      enabled: fileId !== undefined,
    },
  });
};
