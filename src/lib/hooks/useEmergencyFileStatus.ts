import { useState, useEffect } from 'react';
import { isFileEmergencyAccessible } from '../../utils/emergencyAccess';

export const useEmergencyFileStatus = (fileId?: number) => {
  const [isEmergencyFile, setIsEmergencyFile] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkEmergencyStatus = async () => {
      if (fileId === undefined) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const status = await isFileEmergencyAccessible(fileId.toString());
        setIsEmergencyFile(status);
      } catch (err) {
        console.error('Failed to check emergency status:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsEmergencyFile(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkEmergencyStatus();
  }, [fileId]);

  const refetch = async () => {
    if (fileId !== undefined) {
      try {
        setIsLoading(true);
        setError(null);
        const status = await isFileEmergencyAccessible(fileId.toString());
        setIsEmergencyFile(status);
      } catch (err) {
        console.error('Failed to refetch emergency status:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsEmergencyFile(false);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    data: isEmergencyFile,
    isLoading,
    error,
    refetch
  };
};
