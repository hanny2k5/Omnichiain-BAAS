import express from 'express';
import { config } from '../config/index.js';

const router = express.Router();

// Get all supported chains
router.get('/', async (req, res) => {
  try {
    const { status, type } = req.query;
    
    // Get chains from config
    const allChains = Object.values(config.blockchain.networks).map(network => ({
      id: network.chainId,
      name: network.name,
      symbol: network.name.split(' ')[0].toUpperCase(),
      type: network.chainId > 100000 ? 'testnet' : 'mainnet',
      rpcUrls: [network.rpcUrl],
      explorerUrls: [network.explorerUrl],
      nativeCurrency: {
        name: network.name.split(' ')[0],
        symbol: network.name.split(' ')[0].toUpperCase(),
        decimals: 18
      },
      status: 'active',
      gasEstimationSupported: true,
      maxGasLimit: 30000000
    }));

    // Apply filters
    let filteredChains = allChains;
    
    if (status) {
      filteredChains = filteredChains.filter(chain => chain.status === status);
    }
    
    if (type) {
      filteredChains = filteredChains.filter(chain => chain.type === type);
    }

    res.json({
      chains: filteredChains,
      total: filteredChains.length
    });

  } catch (error) {
    req.logger.error('Failed to fetch chains', { error: error.message });
    res.status(500).json({
      code: 'CHAINS_FETCH_ERROR',
      message: 'Failed to fetch supported chains',
      traceId: req.id
    });
  }
});

// Get specific chain info
router.get('/:chainId', async (req, res) => {
  try {
    const chainId = parseInt(req.params.chainId, 10);
    
    if (isNaN(chainId)) {
      return res.status(400).json({
        code: 'INVALID_CHAIN_ID',
        message: 'Chain ID must be a valid number',
        traceId: req.id
      });
    }

    // Find chain in config
    const network = Object.values(config.blockchain.networks)
      .find(n => n.chainId === chainId);

    if (!network) {
      return res.status(404).json({
        code: 'CHAIN_NOT_FOUND',
        message: `Chain with ID ${chainId} is not supported`,
        traceId: req.id
      });
    }

    const chainInfo = {
      id: network.chainId,
      name: network.name,
      symbol: network.name.split(' ')[0].toUpperCase(),
      type: network.chainId > 100000 ? 'testnet' : 'mainnet',
      rpcUrls: [network.rpcUrl],
      explorerUrls: [network.explorerUrl],
      nativeCurrency: {
        name: network.name.split(' ')[0],
        symbol: network.name.split(' ')[0].toUpperCase(),
        decimals: 18
      },
      status: 'active',
      gasEstimationSupported: true,
      maxGasLimit: 30000000,
      blockTime: getBlockTime(chainId),
      features: {
        eip1559: [1, 137, 42161, 10, 8453].includes(chainId),
        eip2930: true,
        eip712: true
      }
    };

    res.json(chainInfo);

  } catch (error) {
    req.logger.error('Failed to fetch chain info', { 
      error: error.message, 
      chainId: req.params.chainId 
    });
    
    res.status(500).json({
      code: 'CHAIN_INFO_ERROR',
      message: 'Failed to fetch chain information',
      traceId: req.id
    });
  }
});

// Get chain status and metrics
router.get('/:chainId/status', async (req, res) => {
  try {
    const chainId = parseInt(req.params.chainId, 10);
    
    // In a real implementation, this would check the actual chain status
    const status = {
      chainId,
      status: 'active',
      blockHeight: Math.floor(Math.random() * 1000000) + 18000000,
      lastBlockTime: new Date().toISOString(),
      avgBlockTime: getBlockTime(chainId),
      gasPrice: {
        slow: '20000000000',
        standard: '25000000000',
        fast: '30000000000'
      },
      networkHashrate: '250.5 TH/s',
      totalDifficulty: '58750000000000000000000'
    };

    res.json(status);

  } catch (error) {
    req.logger.error('Failed to fetch chain status', { 
      error: error.message, 
      chainId: req.params.chainId 
    });
    
    res.status(500).json({
      code: 'CHAIN_STATUS_ERROR',
      message: 'Failed to fetch chain status',
      traceId: req.id
    });
  }
});

// Helper function to get block time by chain ID
function getBlockTime(chainId) {
  const blockTimes = {
    1: 12,    // Ethereum
    137: 2,   // Polygon
    56: 3,    // BSC
    42161: 1, // Arbitrum
    10: 2,    // Optimism
    8453: 2   // Base
  };
  
  return blockTimes[chainId] || 15;
}

export default router;