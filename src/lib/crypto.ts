import CryptoJS from 'crypto-js';

export async function encryptFile(file: File, key: string): Promise<string> {
  const reader = new FileReader();

  return new Promise((resolve, reject) => {
    reader.onload = () => {
      const wordArray = CryptoJS.lib.WordArray.create(
        reader.result as ArrayBuffer
      );
      const encrypted = CryptoJS.AES.encrypt(wordArray, key).toString();
      resolve(encrypted);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

export function decryptFile(encryptedData: string, key: string): string {
  const decrypted = CryptoJS.AES.decrypt(encryptedData, key);
  const typedArray = CryptoJS.enc.Utf8.stringify(decrypted);
  return typedArray;
}
