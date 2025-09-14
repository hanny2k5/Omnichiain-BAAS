# OmniChain BaaS JavaScript SDK

[![npm version](https://badge.fury.io/js/%40omnichainbaas%2Fsdk.svg)](https://www.npmjs.com/package/@omnichainbaas/sdk)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)

Official JavaScript/TypeScript SDK for OmniChain BaaS - the production-grade multi-chain blockchain development platform.

## Features

- 🌐 **Multi-chain Support**: Unified API for 50+ blockchains
- ⛽ **Gasless Transactions**: EIP-2771 meta-transactions with sponsor policies
- 📄 **Smart Contracts**: Deploy, verify, and manage contracts across chains
- 📁 **IPFS Storage**: Decentralized file storage with pinning
- 🔍 **Blockchain Querying**: SQL-like queries over indexed blockchain data
- 🔒 **Type Safety**: Full TypeScript support with comprehensive types
- ⚡ **Optimized**: Built-in retry logic, request deduplication, and error handling

## Installation

```bash
npm install @omnichainbaas/sdk
# or
yarn add @omnichainbaas/sdk
```

## Quick Start

```typescript
import { OmniChainSDK } from '@omnichainbaas/sdk';

// Initialize the SDK
const sdk = new OmniChainSDK({
  baseURL: 'https://api.omnichain.example.com',
  apiKey: 'your-api-key-here'
});

// Deploy a smart contract
const deployment = await sdk.contracts.deploy({
  chainId: 137, // Polygon
  abi: contractAbi,
  bytecode: contractBytecode,
  constructorArgs: ['Hello', 'World'],
  gasPolicy: 'fast'
});

console.log(`Contract deployed at: ${deployment.address}`);
console.log(`Transaction hash: ${deployment.txHash}`);
```

## Configuration

```typescript
const sdk = new OmniChainSDK({
  baseURL: 'https://api.omnichain.example.com',
  apiKey: 'your-api-key',        // API key authentication
  // OR
  bearerToken: 'your-jwt-token', // JWT authentication
  timeout: 30000,                // Request timeout (default: 30s)
  retries: 3                     // Retry attempts (default: 3)
});
```

## API Reference

### Chains

```typescript
// List all supported chains
const chains = await sdk.chains.list();

// Get specific chain info
const polygonInfo = await sdk.chains.get(137);

// Get chain status
const status = await sdk.chains.getStatus(137);
```

### Smart Contracts

```typescript
// Compile Solidity source
const compiled = await sdk.contracts.compile({
  source: solidityCode,
  contractName: 'MyContract',
  solcVersion: '0.8.19'
});

// Deploy contract
const deployment = await sdk.contracts.deploy({
  chainId: 137,
  abi: compiled.abi,
  bytecode: compiled.bytecode,
  constructorArgs: [1000],
  gasPolicy: 'standard'
});

// Verify contract on block explorer
await sdk.contracts.verify(deployment.address, {
  chainId: 137,
  sourceCode: solidityCode,
  contractName: 'MyContract',
  compilerVersion: '0.8.19'
});

// Get contract info
const contractInfo = await sdk.contracts.get(deployment.address, 137);
```

### Gasless Transactions

```typescript
// Create forward request for gasless transaction
const forwardRequest = sdk.gasless.createForwardRequest({
  from: userAddress,
  to: contractAddress,
  gas: '100000',
  nonce: '1',
  data: encodedFunctionCall
});

// Sign with user's private key (using ethers.js)
const signature = await user.signTypedData(domain, types, forwardRequest);

// Relay the transaction
const relayResult = await sdk.gasless.relay({
  forwardRequest,
  signature,
  sponsorPolicyId: 'policy-free-tier'
});

console.log(`Gasless transaction hash: ${relayResult.txHash}`);

// Check relay status
const status = await sdk.gasless.getRelayStatus(relayResult.txHash);
```

### IPFS Storage

```typescript
// Upload file to IPFS
const file = new File([content], 'document.pdf');
const uploadResult = await sdk.storage.uploadFile(file, {
  pin: true,
  fileName: 'important-document.pdf'
});

console.log(`IPFS CID: ${uploadResult.cid}`);
console.log(`Gateway URL: ${uploadResult.gatewayUrl}`);

// Upload JSON metadata
const metadata = {
  name: 'My NFT',
  description: 'An awesome NFT',
  image: 'ipfs://QmPreviouslyUploadedImage'
};

const jsonResult = await sdk.storage.uploadJSON(metadata, {
  fileName: 'metadata.json'
});

// Get file info
const pinStatus = await sdk.storage.getPinStatus(uploadResult.cid);

// List pinned files
const pinnedFiles = await sdk.storage.listPinnedFiles({
  limit: 50,
  offset: 0
});
```

### Blockchain Querying

```typescript
// Execute SQL query over blockchain data
const result = await sdk.query.sql(
  'SELECT COUNT(*) as tx_count, DATE(block_timestamp) as date FROM ethereum.transactions WHERE block_timestamp >= ? GROUP BY DATE(block_timestamp) ORDER BY date DESC',
  ['2024-01-01']
);

console.log('Query results:', result.rows);

// Get recent transactions for a chain
const transactions = await sdk.query.getTransactions(137, {
  limit: 100,
  fromBlock: 50000000
});

// Get contract events
const events = await sdk.query.getContractEvents(
  137,
  '0x742d35Cc6634C0532925a3b8D98D5DB2dA7AC9ba',
  {
    fromBlock: 50000000,
    eventSignature: '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef' // Transfer
  }
);

// Save query for reuse
await sdk.query.saveQuery({
  name: 'Daily Transaction Count',
  query: 'SELECT COUNT(*) as count, DATE(block_timestamp) as date FROM ethereum.transactions WHERE block_timestamp >= ? GROUP BY DATE(block_timestamp)',
  description: 'Get daily transaction counts'
});
```

## Error Handling

The SDK provides structured error handling with detailed error information:

```typescript
try {
  await sdk.contracts.deploy(invalidParams);
} catch (error) {
  console.error('Deployment failed:', {
    code: error.code,
    message: error.message,
    details: error.details,
    traceId: error.traceId
  });
}
```

## Rate Limiting

The SDK automatically handles rate limiting with exponential backoff:

- **Default Rate Limit**: 100 requests per 15 minutes
- **Burst Limit**: 200 requests
- **Automatic Retry**: Up to 3 attempts with exponential backoff

## TypeScript Support

The SDK is written in TypeScript and provides comprehensive type definitions:

```typescript
import { 
  OmniChainSDK, 
  ChainInfo, 
  DeployContractRequest, 
  IPFSUploadResponse 
} from '@omnichainbaas/sdk';

// All API methods are fully typed
const deployment: DeployContractResponse = await sdk.contracts.deploy({
  chainId: 137,
  abi: [],
  bytecode: '0x...'
});
```

## Examples

### NFT Marketplace Integration

```typescript
// Upload NFT metadata to IPFS
const metadata = {
  name: 'Awesome NFT #1',
  description: 'A unique digital collectible',
  image: imageUrl,
  attributes: [
    { trait_type: 'Rarity', value: 'Legendary' },
    { trait_type: 'Power', value: 95 }
  ]
};

const metadataResult = await sdk.storage.uploadJSON(metadata);

// Deploy NFT contract
const nftContract = await sdk.contracts.deploy({
  chainId: 137,
  abi: erc721Abi,
  bytecode: erc721Bytecode,
  constructorArgs: ['MyNFT', 'MNFT', metadataResult.gatewayUrl]
});

// Create gasless minting function
async function mintGasless(to: string, tokenId: number) {
  const mintData = erc721Interface.encodeFunctionData('mint', [to, tokenId]);
  
  const forwardRequest = sdk.gasless.createForwardRequest({
    from: minterAddress,
    to: nftContract.address,
    gas: '200000',
    nonce: await getNonce(minterAddress),
    data: mintData
  });

  const signature = await signer.signTypedData(domain, types, forwardRequest);
  
  return sdk.gasless.relay({
    forwardRequest,
    signature,
    sponsorPolicyId: 'nft-minting-policy'
  });
}
```

### DeFi Analytics Dashboard

```typescript
// Query DeFi protocol data
const uniswapSwaps = await sdk.query.sql(`
  SELECT 
    block_timestamp,
    tx_hash,
    JSON_EXTRACT(data, '$.amount0') as token0_amount,
    JSON_EXTRACT(data, '$.amount1') as token1_amount
  FROM ethereum.events 
  WHERE 
    address = '0x88e6A0c2dDD26FEEb64F039a2c41296FcB3f5640' -- USDC/ETH pool
    AND topic0 = '0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67' -- Swap event
    AND block_timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
  ORDER BY block_timestamp DESC
  LIMIT 1000
`);

// Calculate trading volume
const volume = uniswapSwaps.rows.reduce((total, swap) => {
  return total + Math.abs(parseFloat(swap[2]));
}, 0);

console.log(`24h Trading Volume: ${volume} USDC`);
```

## Development

```bash
# Clone the repository
git clone https://github.com/omnichainbaas/sdk-js.git
cd sdk-js

# Install dependencies
npm install

# Run tests
npm test

# Build the SDK
npm run build

# Generate documentation
npm run docs
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## License

MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- 📖 [Documentation](https://docs.omnichain.example.com)
- 💬 [Discord Community](https://discord.gg/omnichain)
- 🐛 [Issue Tracker](https://github.com/omnichainbaas/sdk-js/issues)
- ✉️ [Email Support](mailto:support@omnichain.example.com)