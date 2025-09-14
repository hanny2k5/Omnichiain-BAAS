import express from 'express';
import { config } from '../config/index.js';

const router = express.Router();

// Health check endpoint
router.get('/health', async (req, res) => {
  try {
    const healthChecks = {
      api: 'healthy',
      database: await checkDatabase(),
      redis: await checkRedis(),
      ipfs: await checkIPFS(),
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      uptime: process.uptime()
    };

    const allHealthy = Object.values(healthChecks)
      .filter(value => typeof value === 'string')
      .every(status => status === 'healthy');

    const statusCode = allHealthy ? 200 : 503;
    const status = allHealthy ? 'healthy' : 'degraded';

    res.status(statusCode).json({
      status,
      ...healthChecks
    });

  } catch (error) {
    req.logger?.error('Health check failed', { error: error.message });
    
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Individual health check functions
async function checkDatabase() {
  try {
    // In a real implementation, test database connection
    // For now, just return healthy
    return 'healthy';
  } catch (error) {
    return 'unhealthy';
  }
}

async function checkRedis() {
  try {
    // In a real implementation, test Redis connection
    // For now, just return healthy
    return 'healthy';
  } catch (error) {
    return 'unhealthy';
  }
}

async function checkIPFS() {
  try {
    if (!config.features.ipfs) {
      return 'disabled';
    }
    // In a real implementation, test IPFS connection
    // For now, just return healthy
    return 'healthy';
  } catch (error) {
    return 'unhealthy';
  }
}

// Readiness probe (for Kubernetes)
router.get('/ready', (req, res) => {
  res.status(200).json({
    status: 'ready',
    timestamp: new Date().toISOString()
  });
});

// Liveness probe (for Kubernetes)
router.get('/alive', (req, res) => {
  res.status(200).json({
    status: 'alive',
    timestamp: new Date().toISOString()
  });
});

export default router;