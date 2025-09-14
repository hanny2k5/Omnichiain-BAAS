export interface APIConfig {
  baseURL: string;
  apiKey?: string;
  bearerToken?: string;
  timeout?: number;
  retries?: number;
}

export interface ChainInfo {
  id: number;
  name: string;
  symbol: string;
  type: 'mainnet' | 'testnet';
  rpcUrls: string[];
  explorerUrls: string[];
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  status: 'active' | 'maintenance' | 'deprecated';
  gasEstimationSupported: boolean;
  maxGasLimit: number;
}

export interface DeployContractRequest {
  chainId: number;
  abi: any[];
  bytecode: string;
  constructorArgs?: any[];
  gasPolicy?: 'slow' | 'standard' | 'fast' | 'rapid';
}

export interface DeployContractResponse {
  address: string;
  txHash: string;
  chainId: number;
  gasUsed: number;
  deploymentCost: string;
  verified: boolean;
  createdAt: string;
}

export interface RelayMetaTxRequest {
  forwardRequest: {
    from: string;
    to: string;
    value: string;
    gas: string;
    nonce: string;
    data: string;
  };
  signature: string;
  sponsorPolicyId?: string;
}

export interface RelayMetaTxResponse {
  relayed: boolean;
  txHash: string;
  forwarder: string;
  gasUsed: number;
  effectiveGasPrice: string;
  sponsorPolicy: string;
}

export interface IPFSUploadResponse {
  cid: string;
  size: number;
  pinned: boolean;
  gatewayUrl: string;
  uploadedAt: string;
  fileName?: string;
  mimeType?: string;
}

export interface SQLQueryRequest {
  query: string;
  params?: any[];
  timeoutMs?: number;
}

export interface SQLQueryResponse {
  columns: string[];
  rows: any[][];
  rowCount: number;
  executionTimeMs: number;
  cached: boolean;
  executedAt: string;
}

export interface SponsorPolicy {
  id: string;
  name: string;
  description: string;
  limits: {
    dailyLimit: number;
    monthlyLimit: number;
    maxGasLimit: number;
    maxValueWei: string;
  };
  chains: number[];
  active: boolean;
  createdAt: string;
}

export interface APIError {
  code: string;
  message: string;
  details?: any;
  traceId: string;
}