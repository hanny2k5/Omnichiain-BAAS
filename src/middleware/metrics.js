import client from 'prom-client';

// Create a Registry to register the metrics
const register = new client.Registry();

// Add default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10],
  registers: [register]
});

const blockchainRequestsTotal = new client.Counter({
  name: 'blockchain_requests_total',
  help: 'Total number of blockchain requests',
  labelNames: ['chain_id', 'method', 'status'],
  registers: [register]
});

const contractDeploymentsTotal = new client.Counter({
  name: 'contract_deployments_total',
  help: 'Total number of contract deployments',
  labelNames: ['chain_id', 'status'],
  registers: [register]
});

const gaslessTransactionsTotal = new client.Counter({
  name: 'gasless_transactions_total',
  help: 'Total number of gasless transactions',
  labelNames: ['chain_id', 'status'],
  registers: [register]
});

const ipfsUploadsTotal = new client.Counter({
  name: 'ipfs_uploads_total',
  help: 'Total number of IPFS uploads',
  labelNames: ['status'],
  registers: [register]
});

const sqlQueriesTotal = new client.Counter({
  name: 'sql_queries_total',
  help: 'Total number of SQL queries executed',
  labelNames: ['status'],
  registers: [register]
});

const sqlQueryDuration = new client.Histogram({
  name: 'sql_query_duration_seconds',
  help: 'Duration of SQL queries in seconds',
  buckets: [0.1, 0.5, 1, 5, 10, 30],
  registers: [register]
});

// Middleware to collect HTTP metrics
export const metricsMiddleware = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = (Date.now() - startTime) / 1000;
    const route = req.route ? req.route.path : req.path;
    
    httpRequestsTotal
      .labels(req.method, route, res.statusCode.toString())
      .inc();
    
    httpRequestDuration
      .labels(req.method, route, res.statusCode.toString())
      .observe(duration);
  });

  next();
};

// Metrics endpoint
export const metricsHandler = async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    const metrics = await register.metrics();
    res.end(metrics);
  } catch (error) {
    res.status(500).end(error.message);
  }
};

// Export metrics for use in services
export const metrics = {
  httpRequestsTotal,
  httpRequestDuration,
  blockchainRequestsTotal,
  contractDeploymentsTotal,
  gaslessTransactionsTotal,
  ipfsUploadsTotal,
  sqlQueriesTotal,
  sqlQueryDuration
};

export { register };