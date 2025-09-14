import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import passport from 'passport';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { authMiddleware } from './middleware/auth.js';
import { metricsMiddleware } from './middleware/metrics.js';
import { buildOpenAPISpec } from '../build-openapi.js';

// Import route modules
import healthRoutes from './routes/health.js';
import chainRoutes from './routes/chains.js';
import contractRoutes from './routes/contracts.js';
import gaslessRoutes from './routes/gasless.js';
import storageRoutes from './routes/storage.js';
import queryRoutes from './routes/query.js';
import analyticsRoutes from './routes/analytics.js';
import webhookRoutes from './routes/webhooks.js';
import workflowRoutes from './routes/workflows.js';

class APIGateway {
  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    }));

    // CORS configuration
    this.app.use(cors({
      origin: config.cors.origin,
      credentials: true,
      optionsSuccessStatus: 200
    }));

    // Compression
    this.app.use(compression());

    // Request parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Logging
    this.app.use(morgan('combined', {
      stream: {
        write: (message) => logger.info(message.trim())
      }
    }));

    // Metrics collection
    this.app.use(metricsMiddleware);

    // Rate limiting
    const limiter = rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.maxRequests,
      message: {
        code: 'RATE_LIMITED',
        message: 'Too many requests from this IP',
        retryAfter: Math.ceil(config.rateLimit.windowMs / 1000)
      },
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => {
        // Skip rate limiting for health checks
        return req.path === '/health';
      }
    });
    this.app.use('/api', limiter);

    // Passport initialization
    this.app.use(passport.initialize());

    // Request ID and correlation
    this.app.use((req, res, next) => {
      req.id = req.get('X-Request-ID') || 
                req.get('X-Correlation-ID') || 
                `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      res.set('X-Request-ID', req.id);
      next();
    });

    // Add request context to logger
    this.app.use((req, res, next) => {
      req.logger = logger.child({
        requestId: req.id,
        method: req.method,
        url: req.url,
        userAgent: req.get('User-Agent'),
        ip: req.ip
      });
      next();
    });
  }

  setupRoutes() {
    // Build OpenAPI spec
    buildOpenAPISpec();
    
    // Load OpenAPI documentation
    const openApiSpec = JSON.parse(
      require('fs').readFileSync('./docs/openapi.json', 'utf8')
    );

    // API Documentation
    this.app.use('/docs', swaggerUi.serve);
    this.app.get('/docs', swaggerUi.setup(openApiSpec, {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'OmniChain BaaS API Documentation'
    }));

    // Serve OpenAPI spec
    this.app.get('/openapi.json', (req, res) => {
      res.json(openApiSpec);
    });

    // Health check (no auth required)
    this.app.use('/', healthRoutes);

    // API routes with authentication
    const apiRouter = express.Router();
    
    // Apply authentication middleware to all API routes
    apiRouter.use(authMiddleware);

    // Mount route modules
    apiRouter.use('/chains', chainRoutes);
    apiRouter.use('/contracts', contractRoutes);
    apiRouter.use('/gasless', gaslessRoutes);
    apiRouter.use('/storage', storageRoutes);
    apiRouter.use('/query', queryRoutes);
    apiRouter.use('/analytics', analyticsRoutes);
    apiRouter.use('/webhooks', webhookRoutes);
    apiRouter.use('/workflows', workflowRoutes);

    this.app.use('/api/v1', apiRouter);

    // Redirect root to docs
    this.app.get('/', (req, res) => {
      res.redirect('/docs');
    });
  }

  setupErrorHandling() {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);
  }

  async start() {
    const port = config.server.port;
    const host = config.server.host;

    const server = this.app.listen(port, host, () => {
      logger.info(`🚀 OmniChain BaaS API Gateway started`, {
        port,
        host,
        environment: config.environment,
        version: process.env.npm_package_version || '1.0.0'
      });
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received, shutting down gracefully');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    return server;
  }
}

export default APIGateway;