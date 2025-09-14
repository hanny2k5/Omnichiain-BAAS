import { APIClient } from './client';
import { ChainInfo } from './types';

export class ChainsAPI {
  constructor(private client: APIClient) {}

  /**
   * Get all supported blockchain networks
   */
  async list(filters?: { status?: string; type?: string }): Promise<{ chains: ChainInfo[]; total: number }> {
    return this.client.get('/api/v1/chains', filters);
  }

  /**
   * Get information about a specific blockchain
   */
  async get(chainId: number): Promise<ChainInfo> {
    return this.client.get(`/api/v1/chains/${chainId}`);
  }

  /**
   * Get blockchain status and metrics
   */
  async getStatus(chainId: number): Promise<any> {
    return this.client.get(`/api/v1/chains/${chainId}/status`);
  }
}