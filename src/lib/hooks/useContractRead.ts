import { useReadContract } from 'wagmi';
import { abi, CONTRACT_ADDRESS } from '../../constant';

export const useFileCount = () => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'fileCount',
  });
};

export const useGetFile = (fileId: number | undefined) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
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
    address: CONTRACT_ADDRESS,
    abi,
    functionName: 'files',
    args: fileId !== undefined ? [BigInt(fileId)] : undefined,
    query: {
      enabled: fileId !== undefined,
    },
  });
};
