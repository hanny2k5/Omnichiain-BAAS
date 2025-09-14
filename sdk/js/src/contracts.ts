import { APIClient } from './client';
import { DeployContractRequest, DeployContractResponse } from './types';

export class ContractsAPI {
  constructor(private client: APIClient) {}

  /**
   * Compile Solidity source code
   */
  async compile(params: {
    source: string;
    contractName: string;
    solcVersion?: string;
    optimizationRuns?: number;
  }): Promise<any> {
    return this.client.post('/api/v1/contracts/compile', params);
  }

  /**
   * Deploy a smart contract
   */
  async deploy(params: DeployContractRequest): Promise<DeployContractResponse> {
    return this.client.post('/api/v1/contracts/deploy', params);
  }

  /**
   * Verify a deployed contract on block explorers
   */
  async verify(address: string, params: {
    chainId: number;
    sourceCode: string;
    contractName: string;
    compilerVersion: string;
    constructorArgs?: any[];
  }): Promise<any> {
    return this.client.post(`/api/v1/contracts/${address}/verify`, params);
  }

  /**
   * Get contract information
   */
  async get(address: string, chainId?: number): Promise<any> {
    const params = chainId ? { chainId } : undefined;
    return this.client.get(`/api/v1/contracts/${address}`, params);
  }

  /**
   * Estimate gas for contract deployment
   */
  async estimateDeploymentGas(params: {
    chainId: number;
    abi: any[];
    bytecode: string;
    constructorArgs?: any[];
  }): Promise<any> {
    return this.client.post('/api/v1/contracts/estimate-gas', params);
  }
}