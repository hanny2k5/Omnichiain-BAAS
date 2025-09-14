import jwt from 'jsonwebtoken';
import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

// JWT Strategy configuration
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: config.jwt.secret,
  algorithms: ['HS256']
};

passport.use(new JwtStrategy(jwtOptions, async (payload, done) => {
  try {
    // In a real implementation, you would validate the user from database
    const user = {
      id: payload.sub,
      email: payload.email,
      roles: payload.roles || ['user'],
      scopes: payload.scopes || []
    };
    
    return done(null, user);
  } catch (error) {
    logger.error('JWT Strategy error', { error: error.message });
    return done(error, false);
  }
}));

// API Key authentication
const validateApiKey = async (apiKey) => {
  // In a real implementation, validate API key against database
  // For demo purposes, accept any key that starts with 'ak_'
  if (!apiKey || !apiKey.startsWith('ak_')) {
    return null;
  }

  return {
    id: 'api_user',
    type: 'api_key',
    scopes: ['read', 'write'],
    keyId: apiKey.substring(0, 10) + '...'
  };
};

// Authentication middleware
export const authMiddleware = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    const authHeader = req.headers.authorization;

    // Try API Key authentication first
    if (apiKey) {
      const user = await validateApiKey(apiKey);
      if (user) {
        req.user = user;
        req.logger.info('API Key authentication successful', { keyId: user.keyId });
        return next();
      } else {
        return res.status(401).json({
          code: 'INVALID_API_KEY',
          message: 'Invalid API key',
          traceId: req.id
        });
      }
    }

    // Try JWT authentication
    if (authHeader && authHeader.startsWith('Bearer ')) {
      passport.authenticate('jwt', { session: false }, (err, user, info) => {
        if (err) {
          logger.error('JWT authentication error', { error: err.message, requestId: req.id });
          return res.status(500).json({
            code: 'AUTH_ERROR',
            message: 'Authentication service error',
            traceId: req.id
          });
        }

        if (!user) {
          return res.status(401).json({
            code: 'INVALID_TOKEN',
            message: 'Invalid or expired token',
            details: info,
            traceId: req.id
          });
        }

        req.user = user;
        req.logger.info('JWT authentication successful', { userId: user.id });
        return next();
      })(req, res, next);
      return;
    }

    // No authentication provided
    return res.status(401).json({
      code: 'MISSING_AUTH',
      message: 'Authentication required. Provide X-API-Key header or Bearer token.',
      traceId: req.id
    });

  } catch (error) {
    logger.error('Authentication middleware error', { 
      error: error.message, 
      requestId: req.id 
    });
    
    return res.status(500).json({
      code: 'AUTH_SERVICE_ERROR',
      message: 'Authentication service temporarily unavailable',
      traceId: req.id
    });
  }
};

// Authorization middleware for specific scopes
export const requireScope = (requiredScopes = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
        traceId: req.id
      });
    }

    const userScopes = req.user.scopes || [];
    const hasRequiredScope = requiredScopes.every(scope => 
      userScopes.includes(scope) || userScopes.includes('admin')
    );

    if (!hasRequiredScope) {
      return res.status(403).json({
        code: 'INSUFFICIENT_SCOPE',
        message: 'Insufficient permissions for this operation',
        details: {
          required: requiredScopes,
          available: userScopes
        },
        traceId: req.id
      });
    }

    next();
  };
};

// Role-based authorization
export const requireRole = (requiredRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
        traceId: req.id
      });
    }

    const userRoles = req.user.roles || [];
    const hasRequiredRole = requiredRoles.some(role => 
      userRoles.includes(role) || userRoles.includes('admin')
    );

    if (!hasRequiredRole) {
      return res.status(403).json({
        code: 'INSUFFICIENT_ROLE',
        message: 'Insufficient role for this operation',
        details: {
          required: requiredRoles,
          available: userRoles
        },
        traceId: req.id
      });
    }

    next();
  };
};

// Generate JWT token (for testing and OAuth flows)
export const generateToken = (payload, options = {}) => {
  const defaultOptions = {
    expiresIn: config.jwt.expiresIn,
    algorithm: 'HS256'
  };

  return jwt.sign(payload, config.jwt.secret, { ...defaultOptions, ...options });
};

// Verify JWT token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    logger.error('Token verification failed', { error: error.message });
    throw error;
  }
};