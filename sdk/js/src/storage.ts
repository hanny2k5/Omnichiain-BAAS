import { APIClient } from './client';
import { IPFSUploadResponse } from './types';

export class StorageAPI {
  constructor(private client: APIClient) {}

  /**
   * Upload file to IPFS
   */
  async uploadFile(file: File | Buffer, options?: {
    pin?: boolean;
    fileName?: string;
    metadata?: any;
  }): Promise<IPFSUploadResponse> {
    return this.client.upload('/api/v1/storage/ipfs/upload', file, options);
  }

  /**
   * Upload JSON data to IPFS
   */
  async uploadJSON(data: any, options?: {
    fileName?: string;
    pin?: boolean;
  }): Promise<IPFSUploadResponse> {
    return this.client.post('/api/v1/storage/ipfs/json', {
      ...data,
      ...options
    });
  }

  /**
   * Get file from IPFS by CID
   */
  async getFile(cid: string): Promise<Blob> {
    // This would redirect to IPFS gateway
    const response = await fetch(`/api/v1/storage/ipfs/${cid}`);
    return response.blob();
  }

  /**
   * Pin file to IPFS
   */
  async pinFile(cid: string): Promise<any> {
    return this.client.post(`/api/v1/storage/ipfs/${cid}/pin`);
  }

  /**
   * Unpin file from IPFS
   */
  async unpinFile(cid: string): Promise<any> {
    return this.client.delete(`/api/v1/storage/ipfs/${cid}`);
  }

  /**
   * Get pin status of a file
   */
  async getPinStatus(cid: string): Promise<any> {
    return this.client.get(`/api/v1/storage/ipfs/${cid}/status`);
  }

  /**
   * List pinned files
   */
  async listPinnedFiles(options?: {
    limit?: number;
    offset?: number;
  }): Promise<any> {
    return this.client.get('/api/v1/storage/ipfs/pins', options);
  }

  /**
   * Generate IPFS gateway URL
   */
  getGatewayUrl(cid: string, baseUrl = 'https://gateway.omnichain.example.com'): string {
    return `${baseUrl}/ipfs/${cid}`;
  }
}