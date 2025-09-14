import { APIClient } from './client';
import { SQLQueryRequest, SQLQueryResponse } from './types';

export class QueryAPI {
  constructor(private client: APIClient) {}

  /**
   * Execute SQL query over blockchain data
   */
  async sql(query: string, params?: any[], options?: { timeoutMs?: number }): Promise<SQLQueryResponse> {
    const request: SQLQueryRequest = {
      query,
      params,
      timeoutMs: options?.timeoutMs
    };
    return this.client.post('/api/v1/query/sql', request);
  }

  /**
   * Get query execution history
   */
  async getHistory(options?: {
    limit?: number;
    offset?: number;
  }): Promise<any> {
    return this.client.get('/api/v1/query/history', options);
  }

  /**
   * Save a query for later use
   */
  async saveQuery(params: {
    name: string;
    query: string;
    description?: string;
  }): Promise<any> {
    return this.client.post('/api/v1/query/saved', params);
  }

  /**
   * Get saved queries
   */
  async getSavedQueries(): Promise<any> {
    return this.client.get('/api/v1/query/saved');
  }

  /**
   * Execute a saved query
   */
  async executeSavedQuery(queryId: string, params?: any[]): Promise<SQLQueryResponse> {
    return this.client.post(`/api/v1/query/saved/${queryId}/execute`, { params });
  }

  /**
   * Helper methods for common queries
   */
  async getTransactions(chainId: number, options?: {
    fromBlock?: number;
    toBlock?: number;
    limit?: number;
  }): Promise<SQLQueryResponse> {
    let query = `SELECT * FROM chain_${chainId}.transactions`;
    const params: any[] = [];

    const conditions: string[] = [];
    if (options?.fromBlock) {
      conditions.push('block_number >= ?');
      params.push(options.fromBlock);
    }
    if (options?.toBlock) {
      conditions.push('block_number <= ?');
      params.push(options.toBlock);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY block_number DESC';

    if (options?.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
    }

    return this.sql(query, params);
  }

  async getContractEvents(chainId: number, contractAddress: string, options?: {
    fromBlock?: number;
    toBlock?: number;
    eventSignature?: string;
  }): Promise<SQLQueryResponse> {
    let query = `SELECT * FROM chain_${chainId}.events WHERE address = ?`;
    const params: any[] = [contractAddress];

    if (options?.fromBlock) {
      query += ' AND block_number >= ?';
      params.push(options.fromBlock);
    }
    if (options?.toBlock) {
      query += ' AND block_number <= ?';
      params.push(options.toBlock);
    }
    if (options?.eventSignature) {
      query += ' AND topic0 = ?';
      params.push(options.eventSignature);
    }

    query += ' ORDER BY block_number DESC, log_index DESC';

    return this.sql(query, params);
  }

  async getTokenTransfers(chainId: number, tokenAddress: string, options?: {
    from?: string;
    to?: string;
    limit?: number;
  }): Promise<SQLQueryResponse> {
    // ERC-20 Transfer event: Transfer(address,address,uint256)
    const transferSignature = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
    
    let query = `SELECT * FROM chain_${chainId}.events WHERE address = ? AND topic0 = ?`;
    const params: any[] = [tokenAddress, transferSignature];

    if (options?.from) {
      query += ' AND topic1 = ?';
      params.push(`0x000000000000000000000000${options.from.slice(2).toLowerCase()}`);
    }
    if (options?.to) {
      query += ' AND topic2 = ?';
      params.push(`0x000000000000000000000000${options.to.slice(2).toLowerCase()}`);
    }

    query += ' ORDER BY block_number DESC, log_index DESC';

    if (options?.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
    }

    return this.sql(query, params);
  }
}