import { ethers } from 'ethers';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { metrics } from '../middleware/metrics.js';

class MultiChainService {
  constructor() {
    this.providers = new Map();
    this.initialize();
  }

  initialize() {
    // Initialize providers for each supported network
    for (const [networkName, networkConfig] of Object.entries(config.blockchain.networks)) {
      try {
        if (networkConfig.rpcUrl) {
          const provider = new ethers.JsonRpcProvider(networkConfig.rpcUrl, {
            chainId: networkConfig.chainId,
            name: networkConfig.name
          });

          // Add retry logic and connection monitoring
          provider._pollingInterval = 4000; // 4 seconds
          
          this.providers.set(networkConfig.chainId, {
            provider,
            config: networkConfig,
            networkName
          });

          logger.info('Initialized provider', {
            chainId: networkConfig.chainId,
            name: networkConfig.name,
            rpcUrl: networkConfig.rpcUrl.replace(/(\/\/[^:]+:)[^@]+(@)/, '$1***$2') // Mask credentials
          });
        }
      } catch (error) {
        logger.error('Failed to initialize provider', {
          networkName,
          chainId: networkConfig.chainId,
          error: error.message
        });
      }
    }
  }

  getProvider(chainId) {
    const providerInfo = this.providers.get(chainId);
    if (!providerInfo) {
      throw new Error(`Unsupported chain ID: ${chainId}`);
    }
    return providerInfo;
  }

  async getBlockNumber(chainId) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const blockNumber = await provider.getBlockNumber();
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getBlockNumber', 'success')
        .inc();

      logger.debug('Block number retrieved', {
        chainId,
        blockNumber,
        duration: Date.now() - startTime
      });

      return blockNumber;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getBlockNumber', 'error')
        .inc();

      logger.error('Failed to get block number', {
        chainId,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async getBlock(chainId, blockNumberOrHash) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const block = await provider.getBlock(blockNumberOrHash);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getBlock', 'success')
        .inc();

      return block;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getBlock', 'error')
        .inc();

      logger.error('Failed to get block', {
        chainId,
        blockNumberOrHash,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async getTransaction(chainId, txHash) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const transaction = await provider.getTransaction(txHash);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getTransaction', 'success')
        .inc();

      return transaction;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getTransaction', 'error')
        .inc();

      logger.error('Failed to get transaction', {
        chainId,
        txHash,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async getTransactionReceipt(chainId, txHash) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const receipt = await provider.getTransactionReceipt(txHash);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getTransactionReceipt', 'success')
        .inc();

      return receipt;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getTransactionReceipt', 'error')
        .inc();

      logger.error('Failed to get transaction receipt', {
        chainId,
        txHash,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async estimateGas(chainId, transaction) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const gasEstimate = await provider.estimateGas(transaction);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'estimateGas', 'success')
        .inc();

      return gasEstimate;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'estimateGas', 'error')
        .inc();

      logger.error('Failed to estimate gas', {
        chainId,
        transaction,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async sendTransaction(chainId, signedTransaction) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const response = await provider.broadcastTransaction(signedTransaction);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'sendTransaction', 'success')
        .inc();

      logger.info('Transaction sent', {
        chainId,
        txHash: response.hash,
        duration: Date.now() - startTime
      });

      return response;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'sendTransaction', 'error')
        .inc();

      logger.error('Failed to send transaction', {
        chainId,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async getFeeData(chainId) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const feeData = await provider.getFeeData();
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getFeeData', 'success')
        .inc();

      return feeData;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getFeeData', 'error')
        .inc();

      logger.error('Failed to get fee data', {
        chainId,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async getBalance(chainId, address) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const balance = await provider.getBalance(address);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getBalance', 'success')
        .inc();

      return balance;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getBalance', 'error')
        .inc();

      logger.error('Failed to get balance', {
        chainId,
        address,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async getCode(chainId, address) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const code = await provider.getCode(address);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getCode', 'success')
        .inc();

      return code;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getCode', 'error')
        .inc();

      logger.error('Failed to get code', {
        chainId,
        address,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async call(chainId, transaction, blockTag = 'latest') {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const result = await provider.call(transaction, blockTag);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'call', 'success')
        .inc();

      return result;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'call', 'error')
        .inc();

      logger.error('Failed to call contract', {
        chainId,
        transaction,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async getLogs(chainId, filter) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      const logs = await provider.getLogs(filter);
      
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getLogs', 'success')
        .inc();

      return logs;
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'getLogs', 'error')
        .inc();

      logger.error('Failed to get logs', {
        chainId,
        filter,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  // Health check for all providers
  async healthCheck() {
    const results = {};
    
    for (const [chainId, providerInfo] of this.providers) {
      try {
        const startTime = Date.now();
        await providerInfo.provider.getBlockNumber();
        
        results[chainId] = {
          status: 'healthy',
          name: providerInfo.config.name,
          responseTime: Date.now() - startTime
        };
      } catch (error) {
        results[chainId] = {
          status: 'unhealthy',
          name: providerInfo.config.name,
          error: error.message
        };
      }
    }

    return results;
  }

  // Get network statistics
  async getNetworkStats(chainId) {
    try {
      const { provider, config: networkConfig } = this.getProvider(chainId);
      
      const [blockNumber, feeData] = await Promise.all([
        provider.getBlockNumber(),
        provider.getFeeData()
      ]);

      return {
        chainId,
        name: networkConfig.name,
        blockNumber,
        gasPrice: feeData.gasPrice?.toString(),
        maxFeePerGas: feeData.maxFeePerGas?.toString(),
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas?.toString(),
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to get network stats', {
        chainId,
        error: error.message
      });
      throw error;
    }
  }

  // Batch RPC requests
  async batchRequest(chainId, requests) {
    const startTime = Date.now();
    try {
      const { provider } = this.getProvider(chainId);
      
      // Execute all requests in parallel
      const results = await Promise.allSettled(
        requests.map(request => this.executeRequest(provider, request))
      );

      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'batch', 'success')
        .inc();

      logger.debug('Batch request completed', {
        chainId,
        requestCount: requests.length,
        duration: Date.now() - startTime
      });

      return results.map((result, index) => ({
        index,
        success: result.status === 'fulfilled',
        data: result.status === 'fulfilled' ? result.value : null,
        error: result.status === 'rejected' ? result.reason.message : null
      }));
    } catch (error) {
      metrics.blockchainRequestsTotal
        .labels(chainId.toString(), 'batch', 'error')
        .inc();

      logger.error('Batch request failed', {
        chainId,
        error: error.message,
        duration: Date.now() - startTime
      });
      throw error;
    }
  }

  async executeRequest(provider, request) {
    const { method, params = [] } = request;
    
    switch (method) {
      case 'eth_blockNumber':
        return await provider.getBlockNumber();
      case 'eth_getBalance':
        return await provider.getBalance(params[0], params[1] || 'latest');
      case 'eth_getCode':
        return await provider.getCode(params[0], params[1] || 'latest');
      case 'eth_call':
        return await provider.call(params[0], params[1] || 'latest');
      case 'eth_estimateGas':
        return await provider.estimateGas(params[0]);
      case 'eth_getTransaction':
        return await provider.getTransaction(params[0]);
      case 'eth_getTransactionReceipt':
        return await provider.getTransactionReceipt(params[0]);
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  }
}

// Create singleton instance
export const multiChainService = new MultiChainService();
export default MultiChainService;