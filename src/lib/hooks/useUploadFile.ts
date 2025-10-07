import { useWriteContract } from 'wagmi';
import { abi } from '../../constant';

const contractAddress = '0xDbf683f28336e0F96870151A6Bb63b6A8533a5bd';

export const useUploadFile = () => {
  const { writeContract } = useWriteContract();
  const upload = async (fileHash: string, users: `0x${string}`[], keys: string[]) => {
    await writeContract({
      address: contractAddress as `0x${string}`,
      abi,
      functionName: 'uploadFile',
      args: [fileHash, users, keys],
    });
  };
  return { upload };
};
