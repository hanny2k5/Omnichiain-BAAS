import express from 'express';
import { requireScope } from '../middleware/auth.js';

const router = express.Router();

// Execute SQL query
router.post('/sql', requireScope(['query:read']), async (req, res) => {
  try {
    const { query, params = [], timeoutMs = 30000 } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        code: 'INVALID_QUERY',
        message: 'Query must be a non-empty string',
        traceId: req.id
      });
    }

    // Basic SQL injection protection
    const dangerousKeywords = ['DROP', 'DELETE', 'UPDATE', 'INSERT', 'CREATE', 'ALTER', 'TRUNCATE'];
    const upperQuery = query.toUpperCase();
    
    for (const keyword of dangerousKeywords) {
      if (upperQuery.includes(keyword)) {
        return res.status(400).json({
          code: 'FORBIDDEN_OPERATION',
          message: `Query contains forbidden operation: ${keyword}`,
          traceId: req.id
        });
      }
    }

    // Validate timeout
    if (timeoutMs > 300000) { // 5 minutes max
      return res.status(400).json({
        code: 'TIMEOUT_TOO_LONG',
        message: 'Timeout cannot exceed 300 seconds',
        traceId: req.id
      });
    }

    const startTime = Date.now();

    // Mock query execution - in real implementation, execute against data warehouse
    const mockResults = await executeMockQuery(query, params);
    
    const executionTime = Date.now() - startTime;

    const response = {
      columns: mockResults.columns,
      rows: mockResults.rows,
      rowCount: mockResults.rows.length,
      executionTimeMs: executionTime,
      cached: Math.random() > 0.7, // 30% chance of cached result
      query: query.substring(0, 200) + (query.length > 200 ? '...' : ''),
      executedAt: new Date().toISOString()
    };

    req.logger.info('SQL query executed', {
      executionTime,
      rowCount: response.rowCount,
      cached: response.cached,
      userId: req.user.id
    });

    res.json(response);

  } catch (error) {
    req.logger.error('SQL query execution failed', { 
      error: error.message,
      query: req.body.query?.substring(0, 100) 
    });
    
    if (error.code === 'QUERY_TIMEOUT') {
      res.status(408).json({
        code: 'QUERY_TIMEOUT',
        message: 'Query execution timed out',
        traceId: req.id
      });
    } else if (error.code === 'SYNTAX_ERROR') {
      res.status(400).json({
        code: 'INVALID_SQL_QUERY',
        message: 'Syntax error in SQL query',
        details: {
          line: error.line || 1,
          column: error.column || 1,
          error: error.sqlError
        },
        traceId: req.id
      });
    } else {
      res.status(500).json({
        code: 'QUERY_EXECUTION_ERROR',
        message: 'Failed to execute query',
        traceId: req.id
      });
    }
  }
});

// Get query history
router.get('/history', requireScope(['query:read']), async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    // Mock query history
    const history = Array.from({ length: Math.min(parseInt(limit), 100) }, (_, i) => ({
      id: `query_${Date.now()}_${i}`,
      query: `SELECT * FROM ethereum.transactions WHERE block_timestamp >= '2024-01-${(i % 30) + 1}' LIMIT 100`,
      executedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      executionTimeMs: Math.floor(Math.random() * 5000) + 100,
      rowCount: Math.floor(Math.random() * 10000),
      status: Math.random() > 0.1 ? 'completed' : 'failed'
    }));

    res.json({
      queries: history,
      total: Math.floor(Math.random() * 1000) + 100,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    req.logger.error('Failed to fetch query history', { error: error.message });
    
    res.status(500).json({
      code: 'HISTORY_FETCH_ERROR',
      message: 'Failed to fetch query history',
      traceId: req.id
    });
  }
});

// Save query
router.post('/saved', requireScope(['query:write']), async (req, res) => {
  try {
    const { name, query, description } = req.body;

    if (!name || !query) {
      return res.status(400).json({
        code: 'MISSING_REQUIRED_FIELDS',
        message: 'name and query are required',
        traceId: req.id
      });
    }

    // Mock saved query
    const savedQuery = {
      id: `saved_${Date.now()}`,
      name,
      query,
      description: description || '',
      createdAt: new Date().toISOString(),
      createdBy: req.user.id,
      lastExecuted: null,
      executionCount: 0
    };

    req.logger.info('Query saved', {
      queryId: savedQuery.id,
      name: savedQuery.name,
      userId: req.user.id
    });

    res.status(201).json(savedQuery);

  } catch (error) {
    req.logger.error('Failed to save query', { 
      error: error.message,
      name: req.body.name 
    });
    
    res.status(500).json({
      code: 'QUERY_SAVE_ERROR',
      message: 'Failed to save query',
      traceId: req.id
    });
  }
});

// Get saved queries
router.get('/saved', requireScope(['query:read']), async (req, res) => {
  try {
    // Mock saved queries
    const savedQueries = [
      {
        id: 'saved_1',
        name: 'Daily Transaction Count',
        query: 'SELECT COUNT(*) as tx_count, DATE(block_timestamp) as date FROM ethereum.transactions WHERE block_timestamp >= ? GROUP BY DATE(block_timestamp)',
        description: 'Get daily transaction counts for Ethereum',
        createdAt: '2024-01-01T00:00:00Z',
        createdBy: req.user.id,
        lastExecuted: '2024-01-15T10:00:00Z',
        executionCount: 15
      },
      {
        id: 'saved_2',
        name: 'Top Contracts by Volume',
        query: 'SELECT contract_address, SUM(value) as total_volume FROM ethereum.transactions WHERE block_timestamp >= ? GROUP BY contract_address ORDER BY total_volume DESC LIMIT 10',
        description: 'Find contracts with highest transaction volume',
        createdAt: '2024-01-05T00:00:00Z',
        createdBy: req.user.id,
        lastExecuted: null,
        executionCount: 0
      }
    ];

    res.json({
      queries: savedQueries,
      total: savedQueries.length
    });

  } catch (error) {
    req.logger.error('Failed to fetch saved queries', { error: error.message });
    
    res.status(500).json({
      code: 'SAVED_QUERIES_FETCH_ERROR',
      message: 'Failed to fetch saved queries',
      traceId: req.id
    });
  }
});

// Execute saved query
router.post('/saved/:queryId/execute', requireScope(['query:read']), async (req, res) => {
  try {
    const { queryId } = req.params;
    const { params = [] } = req.body;

    // Mock saved query execution
    const mockResults = await executeMockQuery(
      'SELECT COUNT(*) as tx_count, DATE(block_timestamp) as date FROM ethereum.transactions WHERE block_timestamp >= ? GROUP BY DATE(block_timestamp)',
      params
    );

    const response = {
      queryId,
      columns: mockResults.columns,
      rows: mockResults.rows,
      rowCount: mockResults.rows.length,
      executionTimeMs: Math.floor(Math.random() * 2000) + 100,
      executedAt: new Date().toISOString()
    };

    res.json(response);

  } catch (error) {
    req.logger.error('Failed to execute saved query', { 
      error: error.message,
      queryId: req.params.queryId 
    });
    
    res.status(500).json({
      code: 'SAVED_QUERY_EXECUTION_ERROR',
      message: 'Failed to execute saved query',
      traceId: req.id
    });
  }
});

// Mock query execution function
async function executeMockQuery(query, params) {
  // Simulate query execution delay
  await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 100));

  // Generate mock results based on query type
  if (query.toLowerCase().includes('count')) {
    return {
      columns: ['count'],
      rows: [[Math.floor(Math.random() * 100000) + 1000]]
    };
  }

  if (query.toLowerCase().includes('transaction')) {
    const numRows = Math.floor(Math.random() * 50) + 10;
    return {
      columns: ['tx_hash', 'block_number', 'from_address', 'to_address', 'value'],
      rows: Array.from({ length: numRows }, () => [
        `0x${Math.random().toString(16).substr(2, 64)}`,
        Math.floor(Math.random() * 1000000) + 18000000,
        `0x${Math.random().toString(16).substr(2, 40)}`,
        `0x${Math.random().toString(16).substr(2, 40)}`,
        (Math.random() * 10).toFixed(6)
      ])
    };
  }

  if (query.toLowerCase().includes('event')) {
    const numRows = Math.floor(Math.random() * 100) + 20;
    return {
      columns: ['block_number', 'tx_hash', 'log_index', 'address', 'topic0'],
      rows: Array.from({ length: numRows }, () => [
        Math.floor(Math.random() * 1000000) + 18000000,
        `0x${Math.random().toString(16).substr(2, 64)}`,
        Math.floor(Math.random() * 10),
        `0x${Math.random().toString(16).substr(2, 40)}`,
        `0x${Math.random().toString(16).substr(2, 64)}`
      ])
    };
  }

  // Default mock result
  return {
    columns: ['id', 'value', 'timestamp'],
    rows: Array.from({ length: 10 }, (_, i) => [
      i + 1,
      Math.random().toFixed(4),
      new Date(Date.now() - i * 60000).toISOString()
    ])
  };
}

export default router;