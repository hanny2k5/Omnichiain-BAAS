import { APIClient } from './client';
import { RelayMetaTxRequest, RelayMetaTxResponse, SponsorPolicy } from './types';

export class GaslessAPI {
  constructor(private client: APIClient) {}

  /**
   * Relay a meta-transaction (gasless transaction)
   */
  async relay(params: RelayMetaTxRequest): Promise<RelayMetaTxResponse> {
    return this.client.post('/api/v1/gasless/relay', params);
  }

  /**
   * Get available sponsor policies
   */
  async getPolicies(): Promise<{ policies: SponsorPolicy[]; total: number }> {
    return this.client.get('/api/v1/gasless/policies');
  }

  /**
   * Create a new sponsor policy
   */
  async createPolicy(params: {
    name: string;
    description?: string;
    limits: {
      dailyLimit: number;
      monthlyLimit: number;
      maxGasLimit: number;
      maxValueWei: string;
    };
    chains: number[];
  }): Promise<SponsorPolicy> {
    return this.client.post('/api/v1/gasless/policies', params);
  }

  /**
   * Get relay transaction status
   */
  async getRelayStatus(txHash: string): Promise<any> {
    return this.client.get(`/api/v1/gasless/relay/${txHash}/status`);
  }

  /**
   * Helper method to create EIP-712 signature for meta-transaction
   */
  createForwardRequest(params: {
    from: string;
    to: string;
    value?: string;
    gas: string;
    nonce: string;
    data: string;
  }) {
    return {
      from: params.from,
      to: params.to,
      value: params.value || '0',
      gas: params.gas,
      nonce: params.nonce,
      data: params.data
    };
  }
}