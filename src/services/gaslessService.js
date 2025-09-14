import { ethers } from 'ethers';
import { multiChainService } from './multiChainService.js';
import { logger } from '../utils/logger.js';
import { metrics } from '../middleware/metrics.js';

class GaslessTransactionService {
  constructor() {
    this.forwarders = new Map(); // Trusted forwarder contracts per chain
    this.sponsorPolicies = new Map();
    this.relayerWallets = new Map(); // Relayer wallets per chain
    this.initializeForwarders();
    this.initializeSponsorPolicies();
  }

  initializeForwarders() {
    // Initialize trusted forwarder contracts for each chain
    // In production, these would be deployed MinimalForwarder contracts
    const forwarderAddresses = {
      1: '0x9f81b4e58c0F5CCF8c83Dd6D6F23a6c4c5B1A4B1',      // Ethereum
      137: '0x4d4581c01A50c68B3A95cD75Ff8eac7e4F8f8F8f',    // Polygon
      56: '0x7d4581c01A50c68B3A95cD75Ff8eac7e4F8f8F8f',     // BSC
      42161: '0x8d4581c01A50c68B3A95cD75Ff8eac7e4F8f8F8f',   // Arbitrum
      10: '0x9d4581c01A50c68B3A95cD75Ff8eac7e4F8f8F8f',     // Optimism
      8453: '0xad4581c01A50c68B3A95cD75Ff8eac7e4F8f8F8f'    // Base
    };

    for (const [chainId, address] of Object.entries(forwarderAddresses)) {
      this.forwarders.set(parseInt(chainId), {
        address,
        abi: this.getForwarderABI(),
        active: true
      });
    }
  }

  initializeSponsorPolicies() {
    // Initialize default sponsor policies
    this.sponsorPolicies.set('policy-free-tier', {
      id: 'policy-free-tier',
      name: 'Free Tier',
      limits: {
        dailyLimit: 100,
        monthlyLimit: 1000,
        maxGasLimit: 100000,
        maxValueWei: '0'
      },
      chains: [137, 56], // Polygon, BSC
      active: true,
      usage: {
        daily: 0,
        monthly: 0,
        lastReset: new Date().toISOString()
      }
    });

    this.sponsorPolicies.set('policy-premium', {
      id: 'policy-premium',
      name: 'Premium Plan',
      limits: {
        dailyLimit: 1000,
        monthlyLimit: 10000,
        maxGasLimit: 500000,
        maxValueWei: ethers.parseEther('1').toString()
      },
      chains: [1, 137, 56, 42161, 10, 8453],
      active: true,
      usage: {
        daily: 0,
        monthly: 0,
        lastReset: new Date().toISOString()
      }
    });
  }

  async relayMetaTransaction(forwardRequest, signature, sponsorPolicyId = 'policy-free-tier') {
    const startTime = Date.now();
    
    try {
      // Validate sponsor policy
      const policyValidation = await this.validateSponsorPolicy(sponsorPolicyId, forwardRequest);
      if (!policyValidation.valid) {
        throw new Error(policyValidation.reason);
      }

      // Get chain from forwardRequest (would be embedded in actual request)
      const chainId = this.inferChainId(forwardRequest);
      
      // Verify the signature using EIP-712
      const signatureValid = await this.verifyEIP712Signature(forwardRequest, signature, chainId);
      if (!signatureValid) {
        throw new Error('Invalid signature');
      }

      // Validate nonce
      const nonceValid = await this.validateNonce(forwardRequest.from, forwardRequest.nonce, chainId);
      if (!nonceValid) {
        throw new Error('Invalid nonce');
      }

      // Execute the meta-transaction
      const relayResult = await this.executeMetaTransaction(chainId, forwardRequest, signature, sponsorPolicyId);

      // Update sponsor policy usage
      await this.updatePolicyUsage(sponsorPolicyId, relayResult.gasUsed);

      metrics.gaslessTransactionsTotal
        .labels(chainId.toString(), 'success')
        .inc();

      logger.info('Meta-transaction relayed successfully', {
        txHash: relayResult.txHash,
        from: forwardRequest.from,
        to: forwardRequest.to,
        chainId,
        gasUsed: relayResult.gasUsed,
        sponsorPolicy: sponsorPolicyId,
        executionTime: Date.now() - startTime
      });

      return relayResult;

    } catch (error) {
      metrics.gaslessTransactionsTotal
        .labels('unknown', 'error')
        .inc();

      logger.error('Meta-transaction relay failed', {
        error: error.message,
        from: forwardRequest?.from,
        sponsorPolicy: sponsorPolicyId,
        executionTime: Date.now() - startTime
      });
      throw error;
    }
  }

  async verifyEIP712Signature(forwardRequest, signature, chainId) {
    try {
      const forwarder = this.forwarders.get(chainId);
      if (!forwarder) {
        throw new Error(`No forwarder configured for chain ${chainId}`);
      }

      // EIP-712 domain
      const domain = {
        name: 'MinimalForwarder',
        version: '0.0.1',
        chainId: chainId,
        verifyingContract: forwarder.address
      };

      // EIP-712 types
      const types = {
        ForwardRequest: [
          { name: 'from', type: 'address' },
          { name: 'to', type: 'address' },
          { name: 'value', type: 'uint256' },
          { name: 'gas', type: 'uint256' },
          { name: 'nonce', type: 'uint256' },
          { name: 'data', type: 'bytes' }
        ]
      };

      // Verify signature
      const recoveredAddress = ethers.verifyTypedData(domain, types, forwardRequest, signature);
      
      return recoveredAddress.toLowerCase() === forwardRequest.from.toLowerCase();

    } catch (error) {
      logger.error('EIP-712 signature verification failed', {
        error: error.message,
        chainId,
        from: forwardRequest.from
      });
      return false;
    }
  }

  async validateNonce(from, nonce, chainId) {
    try {
      // In production, this would check against the forwarder contract
      // For demo, we'll accept any nonce
      const expectedNonce = Math.floor(Math.random() * 1000); // Mock current nonce
      return parseInt(nonce, 10) >= expectedNonce;
    } catch (error) {
      logger.error('Nonce validation failed', {
        error: error.message,
        from,
        nonce,
        chainId
      });
      return false;
    }
  }

  async executeMetaTransaction(chainId, forwardRequest, signature, sponsorPolicyId) {
    try {
      const { provider } = multiChainService.getProvider(chainId);
      const forwarder = this.forwarders.get(chainId);

      // Mock execution - in production, this would:
      // 1. Create contract instance for the forwarder
      // 2. Call execute() or verify() then execute()
      // 3. Monitor transaction until confirmation

      const mockTxHash = `0x${Math.random().toString(16).substr(2, 64)}`;
      const mockGasUsed = Math.floor(Math.random() * 50000) + 21000;

      const result = {
        relayed: true,
        txHash: mockTxHash,
        forwarder: forwarder.address,
        gasUsed: mockGasUsed,
        effectiveGasPrice: '20000000000',
        sponsorPolicy: sponsorPolicyId,
        status: 'pending',
        nonce: forwardRequest.nonce,
        blockNumber: null, // Will be filled when mined
        timestamp: new Date().toISOString()
      };

      return result;

    } catch (error) {
      logger.error('Meta-transaction execution failed', {
        error: error.message,
        chainId,
        forwardRequest
      });
      throw error;
    }
  }

  async validateSponsorPolicy(policyId, forwardRequest) {
    const policy = this.sponsorPolicies.get(policyId);
    
    if (!policy) {
      return {
        valid: false,
        reason: 'Invalid sponsor policy',
        details: { policyId }
      };
    }

    if (!policy.active) {
      return {
        valid: false,
        reason: 'Sponsor policy is inactive',
        details: { policyId }
      };
    }

    // Check daily limit
    if (policy.usage.daily >= policy.limits.dailyLimit) {
      return {
        valid: false,
        reason: 'Daily limit exceeded',
        details: {
          dailyLimit: policy.limits.dailyLimit,
          currentUsage: policy.usage.daily
        }
      };
    }

    // Check gas limit
    const gasLimit = parseInt(forwardRequest.gas, 10);
    if (gasLimit > policy.limits.maxGasLimit) {
      return {
        valid: false,
        reason: 'Gas limit exceeds policy maximum',
        details: {
          maxGasLimit: policy.limits.maxGasLimit,
          requestedGas: gasLimit
        }
      };
    }

    // Check value limit
    const value = BigInt(forwardRequest.value || '0');
    const maxValue = BigInt(policy.limits.maxValueWei);
    if (value > maxValue) {
      return {
        valid: false,
        reason: 'Transaction value exceeds policy maximum',
        details: {
          maxValue: maxValue.toString(),
          requestedValue: value.toString()
        }
      };
    }

    return { valid: true };
  }

  async updatePolicyUsage(policyId, gasUsed) {
    const policy = this.sponsorPolicies.get(policyId);
    if (policy) {
      policy.usage.daily += 1;
      policy.usage.monthly += 1;
      
      // Reset counters if needed (simplified daily reset)
      const now = new Date();
      const lastReset = new Date(policy.usage.lastReset);
      if (now.getDate() !== lastReset.getDate()) {
        policy.usage.daily = 1;
        policy.usage.lastReset = now.toISOString();
      }
    }
  }

  inferChainId(forwardRequest) {
    // In a real implementation, chain ID would be part of the request
    // For demo, we'll use Polygon (137) as default
    return 137;
  }

  async getRelayStatus(txHash) {
    try {
      // Mock status check - in production, query the actual blockchain
      const statuses = ['pending', 'confirmed', 'failed'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      return {
        txHash,
        status: randomStatus,
        blockNumber: randomStatus === 'confirmed' ? Math.floor(Math.random() * 1000000) + 18000000 : null,
        blockHash: randomStatus === 'confirmed' ? `0x${Math.random().toString(16).substr(2, 64)}` : null,
        gasUsed: Math.floor(Math.random() * 50000) + 21000,
        effectiveGasPrice: '20000000000',
        confirmations: randomStatus === 'confirmed' ? Math.floor(Math.random() * 100) + 1 : 0,
        updatedAt: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Failed to get relay status', {
        txHash,
        error: error.message
      });
      throw error;
    }
  }

  getSponsorPolicies() {
    return Array.from(this.sponsorPolicies.values());
  }

  createSponsorPolicy(policyData) {
    const policy = {
      id: `policy-${Date.now()}`,
      name: policyData.name,
      description: policyData.description || '',
      limits: {
        dailyLimit: policyData.limits.dailyLimit || 100,
        monthlyLimit: policyData.limits.monthlyLimit || 1000,
        maxGasLimit: policyData.limits.maxGasLimit || 100000,
        maxValueWei: policyData.limits.maxValueWei || '0'
      },
      chains: policyData.chains || [137],
      active: true,
      usage: {
        daily: 0,
        monthly: 0,
        lastReset: new Date().toISOString()
      },
      createdAt: new Date().toISOString()
    };

    this.sponsorPolicies.set(policy.id, policy);
    return policy;
  }

  getForwarderABI() {
    // Minimal Forwarder ABI from OpenZeppelin
    return [
      {
        "inputs": [
          {
            "components": [
              { "internalType": "address", "name": "from", "type": "address" },
              { "internalType": "address", "name": "to", "type": "address" },
              { "internalType": "uint256", "name": "value", "type": "uint256" },
              { "internalType": "uint256", "name": "gas", "type": "uint256" },
              { "internalType": "uint256", "name": "nonce", "type": "uint256" },
              { "internalType": "bytes", "name": "data", "type": "bytes" }
            ],
            "internalType": "struct MinimalForwarder.ForwardRequest",
            "name": "req",
            "type": "tuple"
          },
          { "internalType": "bytes", "name": "signature", "type": "bytes" }
        ],
        "name": "execute",
        "outputs": [
          { "internalType": "bool", "name": "", "type": "bool" },
          { "internalType": "bytes", "name": "", "type": "bytes" }
        ],
        "stateMutability": "payable",
        "type": "function"
      },
      {
        "inputs": [{ "internalType": "address", "name": "from", "type": "address" }],
        "name": "getNonce",
        "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [
          {
            "components": [
              { "internalType": "address", "name": "from", "type": "address" },
              { "internalType": "address", "name": "to", "type": "address" },
              { "internalType": "uint256", "name": "value", "type": "uint256" },
              { "internalType": "uint256", "name": "gas", "type": "uint256" },
              { "internalType": "uint256", "name": "nonce", "type": "uint256" },
              { "internalType": "bytes", "name": "data", "type": "bytes" }
            ],
            "internalType": "struct MinimalForwarder.ForwardRequest",
            "name": "req",
            "type": "tuple"
          },
          { "internalType": "bytes", "name": "signature", "type": "bytes" }
        ],
        "name": "verify",
        "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
        "stateMutability": "view",
        "type": "function"
      }
    ];
  }

  // Get service statistics
  getServiceStats() {
    const policies = Array.from(this.sponsorPolicies.values());
    
    return {
      totalPolicies: policies.length,
      activePolicies: policies.filter(p => p.active).length,
      totalDailyUsage: policies.reduce((sum, p) => sum + p.usage.daily, 0),
      totalMonthlyUsage: policies.reduce((sum, p) => sum + p.usage.monthly, 0),
      supportedChains: Array.from(this.forwarders.keys()),
      forwarderCount: this.forwarders.size
    };
  }
}

// Create singleton instance
export const gaslessTransactionService = new GaslessTransactionService();
export default GaslessTransactionService;