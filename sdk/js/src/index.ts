import { APIClient } from './client';
import { ChainsAPI } from './chains';
import { ContractsAPI } from './contracts';
import { GaslessAPI } from './gasless';
import { StorageAPI } from './storage';
import { QueryAPI } from './query';
import { APIConfig } from './types';

export class OmniChainSDK {
  private client: APIClient;
  
  public readonly chains: ChainsAPI;
  public readonly contracts: ContractsAPI;
  public readonly gasless: GaslessAPI;
  public readonly storage: StorageAPI;
  public readonly query: QueryAPI;

  constructor(config: APIConfig) {
    // Validate configuration
    if (!config.baseURL) {
      throw new Error('baseURL is required');
    }

    if (!config.apiKey && !config.bearerToken) {
      throw new Error('Either apiKey or bearerToken is required');
    }

    // Initialize HTTP client
    this.client = new APIClient({
      baseURL: config.baseURL.replace(/\/$/, ''), // Remove trailing slash
      apiKey: config.apiKey,
      bearerToken: config.bearerToken,
      timeout: config.timeout || 30000,
      retries: config.retries || 3
    });

    // Initialize API modules
    this.chains = new ChainsAPI(this.client);
    this.contracts = new ContractsAPI(this.client);
    this.gasless = new GaslessAPI(this.client);
    this.storage = new StorageAPI(this.client);
    this.query = new QueryAPI(this.client);
  }

  /**
   * Test API connectivity
   */
  async ping(): Promise<{ status: string; timestamp: string }> {
    return this.client.get('/health');
  }

  /**
   * Get SDK version
   */
  getVersion(): string {
    return '1.0.0';
  }

  /**
   * Update API configuration
   */
  updateConfig(_newConfig: Partial<APIConfig>): void {
    // This would update the underlying client configuration
    // Implementation depends on the specific client architecture
    console.warn('updateConfig not implemented in this demo version');
  }
}

// Export types for consumers
export * from './types';

// Export individual API classes for advanced usage
export { ChainsAPI, ContractsAPI, GaslessAPI, StorageAPI, QueryAPI };

// Default export
export default OmniChainSDK;