import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  environment: process.env.NODE_ENV || 'development',
  
  server: {
    port: parseInt(process.env.PORT, 10) || 3000,
    host: process.env.HOST || 'localhost'
  },

  database: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/omnichain_baas',
    pool: {
      min: 2,
      max: 10
    }
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    keyPrefix: 'omnichain:'
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },

  oauth: {
    clientId: process.env.OAUTH_CLIENT_ID,
    clientSecret: process.env.OAUTH_CLIENT_SECRET,
    callbackUrl: process.env.OAUTH_CALLBACK_URL
  },

  blockchain: {
    networks: {
      ethereum: {
        chainId: 1,
        name: 'Ethereum Mainnet',
        rpcUrl: process.env.ETHEREUM_RPC_URL,
        explorerUrl: 'https://etherscan.io'
      },
      polygon: {
        chainId: 137,
        name: 'Polygon Mainnet',
        rpcUrl: process.env.POLYGON_RPC_URL,
        explorerUrl: 'https://polygonscan.com'
      },
      bsc: {
        chainId: 56,
        name: 'BSC Mainnet',
        rpcUrl: process.env.BSC_RPC_URL,
        explorerUrl: 'https://bscscan.com'
      },
      arbitrum: {
        chainId: 42161,
        name: 'Arbitrum One',
        rpcUrl: process.env.ARBITRUM_RPC_URL,
        explorerUrl: 'https://arbiscan.io'
      },
      optimism: {
        chainId: 10,
        name: 'Optimism',
        rpcUrl: process.env.OPTIMISM_RPC_URL,
        explorerUrl: 'https://optimistic.etherscan.io'
      },
      base: {
        chainId: 8453,
        name: 'Base',
        rpcUrl: process.env.BASE_RPC_URL,
        explorerUrl: 'https://basescan.org'
      }
    }
  },

  ipfs: {
    apiUrl: process.env.IPFS_API_URL || 'http://localhost:5001',
    gatewayUrl: process.env.IPFS_GATEWAY_URL || 'http://localhost:8080',
    pinata: {
      apiKey: process.env.PINATA_API_KEY,
      secretKey: process.env.PINATA_SECRET_KEY
    }
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100
  },

  monitoring: {
    prometheusPort: parseInt(process.env.PROMETHEUS_PORT, 10) || 9090,
    jaegerEndpoint: process.env.JAEGER_ENDPOINT
  },

  security: {
    helmetsCSPDirectives: process.env.HELMET_CSP_DIRECTIVES,
    sessionSecret: process.env.SESSION_SECRET || 'your-session-secret'
  },

  external: {
    etherscanApiKey: process.env.ETHERSCAN_API_KEY,
    polygonscanApiKey: process.env.POLYGONSCAN_API_KEY,
    bscscanApiKey: process.env.BSCSCAN_API_KEY
  },

  features: {
    eip2771: process.env.ENABLE_EIP_2771 === 'true',
    erc4337: process.env.ENABLE_ERC_4337 === 'true',
    ipfs: process.env.ENABLE_IPFS === 'true',
    analytics: process.env.ENABLE_ANALYTICS === 'true',
    webhooks: process.env.ENABLE_WEBHOOKS === 'true'
  }
};