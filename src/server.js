import APIGateway from './index.js';
import { logger } from './utils/logger.js';

async function startServer() {
  try {
    const gateway = new APIGateway();
    await gateway.start();
  } catch (error) {
    logger.error('Failed to start server', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

// Start the server
startServer();