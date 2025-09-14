import express from 'express';
import { multiChainService } from '../services/multiChainService.js';
import { requireScope } from '../middleware/auth.js';

const router = express.Router();

// RPC Proxy endpoint for unified blockchain access
router.post('/rpc/:chainId', requireScope(['rpc:execute']), async (req, res) => {
  try {
    const chainId = parseInt(req.params.chainId, 10);
    const { method, params = [], id = 1 } = req.body;

    if (!method) {
      return res.status(400).json({
        jsonrpc: '2.0',
        error: {
          code: -32600,
          message: 'Invalid Request - missing method'
        },
        id
      });
    }

    const startTime = Date.now();
    let result;

    try {
      // Route the RPC call to appropriate service method
      switch (method) {
        case 'eth_blockNumber':
          result = await multiChainService.getBlockNumber(chainId);
          break;
        case 'eth_getBlockByNumber':
        case 'eth_getBlockByHash':
          result = await multiChainService.getBlock(chainId, params[0]);
          break;
        case 'eth_getTransactionByHash':
          result = await multiChainService.getTransaction(chainId, params[0]);
          break;
        case 'eth_getTransactionReceipt':
          result = await multiChainService.getTransactionReceipt(chainId, params[0]);
          break;
        case 'eth_estimateGas':
          result = await multiChainService.estimateGas(chainId, params[0]);
          break;
        case 'eth_sendRawTransaction':
          result = await multiChainService.sendTransaction(chainId, params[0]);
          break;
        case 'eth_getBalance':
          result = await multiChainService.getBalance(chainId, params[0], params[1] || 'latest');
          break;
        case 'eth_getCode':
          result = await multiChainService.getCode(chainId, params[0], params[1] || 'latest');
          break;
        case 'eth_call':
          result = await multiChainService.call(chainId, params[0], params[1] || 'latest');
          break;
        case 'eth_getLogs':
          result = await multiChainService.getLogs(chainId, params[0]);
          break;
        case 'eth_gasPrice':
          const feeData = await multiChainService.getFeeData(chainId);
          result = feeData.gasPrice;
          break;
        default:
          return res.status(400).json({
            jsonrpc: '2.0',
            error: {
              code: -32601,
              message: `Method '${method}' not supported`
            },
            id
          });
      }

      const duration = Date.now() - startTime;

      req.logger.info('RPC call completed', {
        chainId,
        method,
        duration,
        success: true
      });

      res.json({
        jsonrpc: '2.0',
        result,
        id
      });

    } catch (providerError) {
      const duration = Date.now() - startTime;

      req.logger.error('RPC call failed', {
        chainId,
        method,
        duration,
        error: providerError.message
      });

      res.status(500).json({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: 'Internal error',
          data: providerError.message
        },
        id
      });
    }

  } catch (error) {
    req.logger.error('RPC proxy error', {
      error: error.message,
      chainId: req.params.chainId
    });

    res.status(500).json({
      jsonrpc: '2.0',
      error: {
        code: -32603,
        message: 'Internal error'
      },
      id: req.body.id || 1
    });
  }
});

// Batch RPC requests
router.post('/rpc/:chainId/batch', requireScope(['rpc:execute']), async (req, res) => {
  try {
    const chainId = parseInt(req.params.chainId, 10);
    const requests = req.body;

    if (!Array.isArray(requests)) {
      return res.status(400).json({
        error: 'Batch request must be an array'
      });
    }

    if (requests.length > 100) {
      return res.status(400).json({
        error: 'Batch size cannot exceed 100 requests'
      });
    }

    const results = await multiChainService.batchRequest(chainId, requests);

    req.logger.info('Batch RPC completed', {
      chainId,
      requestCount: requests.length,
      successCount: results.filter(r => r.success).length
    });

    // Format results as JSON-RPC responses
    const responses = results.map((result, index) => ({
      jsonrpc: '2.0',
      ...(result.success ? { result: result.data } : {
        error: {
          code: -32603,
          message: result.error || 'Internal error'
        }
      }),
      id: requests[index]?.id || index
    }));

    res.json(responses);

  } catch (error) {
    req.logger.error('Batch RPC error', {
      error: error.message,
      chainId: req.params.chainId
    });

    res.status(500).json({
      error: 'Batch request failed'
    });
  }
});

// Get network statistics
router.get('/stats/:chainId', requireScope(['rpc:read']), async (req, res) => {
  try {
    const chainId = parseInt(req.params.chainId, 10);
    const stats = await multiChainService.getNetworkStats(chainId);

    res.json(stats);

  } catch (error) {
    req.logger.error('Failed to get network stats', {
      error: error.message,
      chainId: req.params.chainId
    });

    res.status(500).json({
      code: 'NETWORK_STATS_ERROR',
      message: 'Failed to retrieve network statistics',
      traceId: req.id
    });
  }
});

// Health check for all providers
router.get('/health', async (req, res) => {
  try {
    const healthResults = await multiChainService.healthCheck();
    
    const allHealthy = Object.values(healthResults).every(result => result.status === 'healthy');
    const statusCode = allHealthy ? 200 : 503;

    res.status(statusCode).json({
      status: allHealthy ? 'healthy' : 'degraded',
      providers: healthResults,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    req.logger.error('RPC health check failed', { error: error.message });

    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// WebSocket proxy for real-time events (placeholder)
router.ws('/ws/:chainId', (ws, req) => {
  const chainId = parseInt(req.params.chainId, 10);
  
  req.logger.info('WebSocket connection established', { chainId });

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      // Handle subscription requests
      if (data.method === 'eth_subscribe') {
        // Mock subscription response
        ws.send(JSON.stringify({
          jsonrpc: '2.0',
          result: `0x${Math.random().toString(16).substr(2, 32)}`,
          id: data.id
        }));
      }
      
    } catch (error) {
      req.logger.error('WebSocket message error', { error: error.message });
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        error: { code: -32700, message: 'Parse error' },
        id: null
      }));
    }
  });

  ws.on('close', () => {
    req.logger.info('WebSocket connection closed', { chainId });
  });

  ws.on('error', (error) => {
    req.logger.error('WebSocket error', { error: error.message, chainId });
  });
});

export default router;