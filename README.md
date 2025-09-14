# 🚀 OmniChain BaaS - Production-Grade Blockchain Platform

> **The easiest way to build blockchain applications.** One API for 50+ blockchains, gasless transactions, smart contract deployment, and enterprise-grade infrastructure.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Required-blue.svg)](https://www.docker.com/)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen.svg)](#)

## 🎯 **New to Blockchain? Start Here!**

- 📚 **Complete Beginner?** → Read [`FOR_BEGINNERS.md`](./FOR_BEGINNERS.md) - *What this app does and why it matters*
- ⚡ **Want to Get Started Fast?** → Follow [`QUICK_START.md`](./QUICK_START.md) - *Get running in 5 minutes*
- 📖 **Detailed Learning Path?** → Read [`BEGINNER_GUIDE.md`](./BEGINNER_GUIDE.md) - *Complete step-by-step guide*
- 🔧 **Developer Documentation?** → Check [`docs/OPENAPI_INTEGRATION.md`](./docs/OPENAPI_INTEGRATION.md) - *API docs and integration*

## ✨ **What Makes OmniChain BaaS Special?**

### 🌐 **One API, 50+ Blockchains**
```javascript
// Deploy to ANY blockchain with the same code
const contract = await omnichain.contracts.deploy({
  chainId: 137, // Polygon
  abi: contractABI,
  bytecode: contractBytecode
});

// Switch to Ethereum? Just change the chainId!
const ethContract = await omnichain.contracts.deploy({
  chainId: 1, // Ethereum - same code!
  abi: contractABI,
  bytecode: contractBytecode
});
```

### ⚡ **Gasless Transactions** 
```javascript
// Users transact without paying gas fees!
const result = await omnichain.gasless.relay({
  forwardRequest: {
    from: userAddress,
    to: contractAddress,
    data: encodedFunction
  },
  signature: userSignature
});
```

### 📦 **Decentralized Storage**
```javascript
// Upload to IPFS with one line
const file = await omnichain.storage.uploadFile(fileData, {
  pin: true, // Keep file available
  fileName: 'my-nft-metadata.json'
});
// Returns: { cid: 'QmXyZ...', gatewayUrl: 'https://...' }
```

### 🔍 **SQL-like Blockchain Queries**
```javascript
// Query blockchain data like a database!
const transactions = await omnichain.query.sql(`
  SELECT * FROM chain_1.transactions 
  WHERE block_number > 18500000 
  AND value > 1000000000000000000
  ORDER BY timestamp DESC
  LIMIT 10
`);
```

A comprehensive blockchain development platform that provides unified APIs and tooling for deploying smart contracts, executing gasless transactions, and managing decentralized storage across 50+ blockchain networks.

## 🚀 Features

- **Multi-Chain Support**: Unified API supporting 50+ blockchains
- **Smart Contract Management**: Deploy, verify, and manage contracts across chains
- **Gasless Transactions**: EIP-2771 meta-transactions with ERC-4337 roadmap
- **Decentralized Storage**: IPFS integration with pinning and CDN
- **Event Indexing**: Real-time blockchain event indexing and querying
- **Analytics Dashboard**: Comprehensive monitoring and analytics
- **Enterprise Security**: KMS-backed wallets, RBAC, audit logging
- **SDKs**: JavaScript, Python, and Go client libraries

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │────│  Auth Service   │────│  Rate Limiter   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┬─────────────────┬─────────────────┬─────────────────┐
│  Contract Mgmt  │   Multi-Chain   │    Gasless      │   IPFS Storage  │
│    Service      │   RPC Proxy     │   Relayer       │    Service      │
└─────────────────┴─────────────────┴─────────────────┴─────────────────┘
         │                 │                 │                 │
         ▼                 ▼                 ▼                 ▼
┌─────────────────┬─────────────────┬─────────────────┬─────────────────┐
│  Event Indexer  │   Analytics     │   Query Engine  │   Workflow      │
│    Service      │   Service       │                 │   Engine        │
└─────────────────┴─────────────────┴─────────────────┴─────────────────┘
         │                 │                 │                 │
         ▼                 ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Data Layer (PostgreSQL + Redis)                      │
└─────────────────────────────────────────────────────────────────────────┘
```

## 🛠️ Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/omnichain-baas/platform.git
   cd platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start with Docker**
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   npm run migrate
   ```

6. **Verify installation**
   ```bash
   curl http://localhost:3000/health
   ```

## 📚 API Documentation

The complete API documentation is available at:
- **Development**: http://localhost:3000/docs
- **Production**: https://api.omnichain.example.com/docs

### Quick Examples

#### Deploy a Smart Contract
```javascript
const response = await fetch('/api/v1/contracts/deploy', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    chainId: 137, // Polygon
    abi: contractAbi,
    bytecode: contractBytecode,
    constructorArgs: ['param1', 'param2']
  })
});

const { address, txHash } = await response.json();
```

#### Send Gasless Transaction
```javascript
const response = await fetch('/api/v1/gasless/relay', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    forwardRequest: {
      from: userAddress,
      to: contractAddress,
      data: encodedData,
      nonce: userNonce
    },
    signature: userSignature,
    sponsorPolicyId: 'policy-123'
  })
});
```

#### Query Blockchain Data
```javascript
const response = await fetch('/api/v1/query/sql', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    query: "SELECT * FROM ethereum.events WHERE contract_address = ? LIMIT 100",
    params: ['0x1234...']
  })
});

const { columns, rows } = await response.json();
```

## 🔧 SDKs

### JavaScript/TypeScript
```bash
npm install @omnichainbaas/sdk
```

```javascript
import { OmniChainSDK } from '@omnichainbaas/sdk';

const sdk = new OmniChainSDK({ apiKey: 'your-api-key' });

// Deploy contract
const deployment = await sdk.contracts.deploy({
  chainId: 137,
  abi: contractAbi,
  bytecode: contractBytecode
});

// Upload to IPFS
const { cid } = await sdk.storage.ipfs.upload(fileBuffer);

// Query data
const results = await sdk.query.sql(
  'SELECT COUNT(*) FROM polygon.transactions WHERE status = ?',
  ['success']
);
```

### Python
```bash
pip install omnichainbaas
```

```python
from omnichainbaas import Client

client = Client(api_key='your-api-key')

# Deploy contract
deployment = client.contracts.deploy(
    chain_id=137,
    abi=contract_abi,
    bytecode=contract_bytecode
)

# Query data
results = client.query.sql(
    "SELECT * FROM ethereum.events WHERE topic = ?",
    ["0x1234..."]
)
```

## 🔐 Security

### Authentication
- **API Keys**: For programmatic access
- **OAuth 2.0/OIDC**: For dashboard users
- **mTLS**: For internal service communication

### Authorization
Role-based access control (RBAC) with scopes:
- `contracts:read`, `contracts:write`
- `transactions:read`, `transactions:write`
- `analytics:read`
- `admin:all`

### Key Management
- AWS KMS integration for wallet private keys
- Hardware Security Modules (HSM) support
- Key rotation and backup procedures

## 📊 Monitoring & Observability

### SLOs
- **Availability**: 99.99% uptime
- **Latency**: P95 < 500ms (reads), P95 < 800ms (writes)
- **Error Rate**: < 0.1%

### Metrics
- Prometheus metrics collection
- Grafana dashboards
- Custom business metrics

### Tracing
- OpenTelemetry integration
- Jaeger distributed tracing
- Request correlation IDs

### Alerting
- SLO-based alerting
- Fast burn (5min) and slow burn (6h) alerts
- Integration with Slack, PagerDuty, email

## 🚀 Deployment

### Production Deployment
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose scale api=3 indexer=2

# Rolling updates
docker-compose pull && docker-compose up -d
```

### Infrastructure as Code
```bash
# Terraform (AWS)
cd infrastructure/aws
terraform init
terraform plan
terraform apply

# Kubernetes
kubectl apply -f k8s/
```

## 🧪 Testing

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Load testing
npm run test:load
```

## 📈 Performance

### Benchmarks
- **Contract Deployment**: ~30 seconds average
- **Transaction Relay**: <2 seconds
- **Query Response**: <200ms P95
- **IPFS Upload**: <5 seconds for 10MB

### Scaling
- Horizontal scaling for all services
- Auto-scaling based on CPU/memory
- Load balancing with health checks
- Database read replicas

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: https://docs.omnichain.example.com
- **Community**: https://discord.gg/omnichain
- **Issues**: https://github.com/omnichain-baas/platform/issues
- **Email**: support@omnichain.example.com

## 🗺️ Roadmap

### Q1 2024
- [x] MVP Release
- [x] EVM Chain Support
- [x] Basic Analytics

### Q2 2024
- [ ] ERC-4337 Account Abstraction
- [ ] Advanced Sponsor Policies
- [ ] Non-EVM Chains (Solana, Cosmos)

### Q3 2024
- [ ] Federated Cross-Chain Queries
- [ ] Workflow Marketplace
- [ ] Advanced Security Features

### Q4 2024
- [ ] Mobile SDKs
- [ ] GraphQL API
- [ ] Enterprise Features