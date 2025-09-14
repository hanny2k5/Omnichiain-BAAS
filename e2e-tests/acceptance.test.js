import request from 'supertest';
import { OmniChainSDK } from '../sdk/js/src/index';
import APIGateway from '../src/index';

describe('OmniChain BaaS E2E Tests', () => {
  let app;
  let sdk;

  beforeAll(async () => {
    const gateway = new APIGateway();
    app = gateway.app;
    sdk = new OmniChainSDK({
      baseURL: 'http://localhost:3000',
      apiKey: 'ak_test_key_for_e2e_testing'
    });
  });

  describe('Health Check', () => {
    test('API should be healthy', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);
      expect(response.body.status).toBe('healthy');
    });
  });

  describe('Contract Deployment Acceptance Test', () => {
    test('Deploy sample ERC-20 to two chains via API/SDK', async () => {
      const erc20ABI = [
        {
          "inputs": [{"name": "_totalSupply", "type": "uint256"}],
          "stateMutability": "nonpayable",
          "type": "constructor"
        }
      ];

      // Deploy to Polygon
      const polygonDeployment = await sdk.contracts.deploy({
        chainId: 137,
        abi: erc20ABI,
        bytecode: '0x608060405234801561001057600080fd5b50',
        constructorArgs: ['1000000']
      });

      // Deploy to BSC  
      const bscDeployment = await sdk.contracts.deploy({
        chainId: 56,
        abi: erc20ABI,
        bytecode: '0x608060405234801561001057600080fd5b50',
        constructorArgs: ['1000000']
      });

      expect(polygonDeployment.address).toMatch(/^0x[a-fA-F0-9]{40}$/);
      expect(bscDeployment.address).toMatch(/^0x[a-fA-F0-9]{40}$/);
    });
  });

  describe('Gasless Transaction Acceptance Test', () => {
    test('Send gasless meta-transaction and verify', async () => {
      const relayResult = await sdk.gasless.relay({
        forwardRequest: {
          from: '0x1234567890123456789012345678901234567890',
          to: '0x742d35Cc6634C0532925a3b8D98D5DB2dA7AC9ba',
          value: '0',
          gas: '100000',
          nonce: '1',
          data: '0x55241077000000000000000000000000000000000000000000000000000000000000002a'
        },
        signature: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1b'
      });

      expect(relayResult.relayed).toBe(true);
      expect(relayResult.txHash).toMatch(/^0x[a-fA-F0-9]{64}$/);
    });
  });

  describe('IPFS Storage Acceptance Test', () => {
    test('Upload NFT metadata and resolve via gateway', async () => {
      const metadata = {
        name: 'Test NFT',
        description: 'Test NFT for acceptance criteria',
        image: 'ipfs://QmTest123'
      };

      const result = await sdk.storage.uploadJSON(metadata);
      expect(result.cid).toMatch(/^Qm[a-zA-Z0-9]{44}$/);
      expect(result.gatewayUrl).toContain(result.cid);
    });
  });

  describe('SQL Query Acceptance Test', () => {
    test('Run SQL query and export results', async () => {
      const result = await sdk.query.sql(
        'SELECT COUNT(*) as tx_count FROM ethereum.transactions LIMIT 1'
      );

      expect(result.columns).toContain('tx_count');
      expect(result.rows).toBeDefined();
      expect(result.executionTimeMs).toBeGreaterThan(0);
    });
  });

  describe('Performance Acceptance Test', () => {
    test('Time-to-first-deploy < 10 minutes (mocked)', async () => {
      const startTime = Date.now();
      
      const deployment = await sdk.contracts.deploy({
        chainId: 137,
        abi: [],
        bytecode: '0x608060405234801561001057600080fd5b50'
      });

      const deployTime = Date.now() - startTime;
      
      expect(deployment.address).toMatch(/^0x[a-fA-F0-9]{40}$/);
      expect(deployTime).toBeLessThan(600000); // 10 minutes in mock mode
    });

    test('Relay write latency < 800ms (mocked)', async () => {
      const startTime = Date.now();
      
      await sdk.gasless.relay({
        forwardRequest: {
          from: '0x1234567890123456789012345678901234567890',
          to: '0x742d35Cc6634C0532925a3b8D98D5DB2dA7AC9ba',
          value: '0',
          gas: '100000',
          nonce: '1',
          data: '0x55241077'
        },
        signature: '0x1234567890abcdef'
      });

      const relayTime = Date.now() - startTime;
      expect(relayTime).toBeLessThan(800); // 800ms SLO
    });
  });
});