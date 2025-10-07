export const abi = [
  [
    {
      inputs: [],
      name: 'fileCount',
      outputs: [
        {
          internalType: 'uint256',
          name: '',
          type: 'uint256',
        },
      ],
      stateMutability: 'view',
      type: 'function',
    },
    {
      inputs: [
        {
          internalType: 'uint256',
          name: '',
          type: 'uint256',
        },
      ],
      name: 'files',
      outputs: [
        {
          internalType: 'address',
          name: 'owner',
          type: 'address',
        },
        {
          internalType: 'string',
          name: 'fileHash',
          type: 'string',
        },
      ],
      stateMutability: 'view',
      type: 'function',
    },
    {
      inputs: [
        {
          internalType: 'uint256',
          name: '_id',
          type: 'uint256',
        },
      ],
      name: 'getFile',
      outputs: [
        {
          internalType: 'string',
          name: '',
          type: 'string',
        },
        {
          internalType: 'string',
          name: '',
          type: 'string',
        },
      ],
      stateMutability: 'view',
      type: 'function',
    },
    {
      inputs: [
        {
          internalType: 'string',
          name: '_fileHash',
          type: 'string',
        },
        {
          internalType: 'address[]',
          name: '_users',
          type: 'address[]',
        },
        {
          internalType: 'string[]',
          name: '_encryptedKeys',
          type: 'string[]',
        },
      ],
      name: 'uploadFile',
      outputs: [],
      stateMutability: 'nonpayable',
      type: 'function',
    },
  ],
] as const;
