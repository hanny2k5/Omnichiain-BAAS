import { create } from 'ipfs-http-client';
import { CID } from 'multiformats/cid';
import axios from 'axios';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { metrics } from '../middleware/metrics.js';

class IPFSService {
  constructor() {
    this.ipfsClient = null;
    this.pinnedFiles = new Map(); // In production, this would be a database
    this.initialize();
  }

  async initialize() {
    try {
      if (!config.features.ipfs) {
        logger.info('IPFS service disabled in configuration');
        return;
      }

      // Initialize IPFS HTTP client
      this.ipfsClient = create({
        url: config.ipfs.apiUrl,
        timeout: 10000
      });

      // Test connection
      const version = await this.ipfsClient.version();
      logger.info('IPFS service initialized', {
        version: version.version,
        apiUrl: config.ipfs.apiUrl
      });

    } catch (error) {
      logger.error('Failed to initialize IPFS service', {
        error: error.message,
        apiUrl: config.ipfs.apiUrl
      });
      
      // Fall back to mock mode for demo
      this.ipfsClient = null;
      logger.warn('IPFS service running in mock mode');
    }
  }

  async uploadFile(fileBuffer, options = {}) {
    const startTime = Date.now();
    
    try {
      let result;

      if (this.ipfsClient) {
        // Use real IPFS
        const addResult = await this.ipfsClient.add(fileBuffer, {
          pin: options.pin !== false,
          cidVersion: 1,
          ...options
        });

        result = {
          cid: addResult.cid.toString(),
          size: addResult.size,
          path: addResult.path
        };
      } else {
        // Mock IPFS upload
        result = {
          cid: this.generateMockCID(),
          size: fileBuffer.length,
          path: this.generateMockCID()
        };
      }

      // Store file metadata
      const fileMetadata = {
        cid: result.cid,
        size: result.size,
        pinned: options.pin !== false,
        uploadedAt: new Date().toISOString(),
        mimeType: options.mimeType,
        fileName: options.fileName,
        metadata: options.metadata || {}
      };

      this.pinnedFiles.set(result.cid, fileMetadata);

      metrics.ipfsUploadsTotal
        .labels('success')
        .inc();

      const executionTime = Date.now() - startTime;

      logger.info('File uploaded to IPFS', {
        cid: result.cid,
        size: result.size,
        pinned: fileMetadata.pinned,
        executionTime
      });

      return {
        cid: result.cid,
        size: result.size,
        pinned: fileMetadata.pinned,
        gatewayUrl: this.getGatewayUrl(result.cid),
        uploadedAt: fileMetadata.uploadedAt,
        fileName: fileMetadata.fileName,
        mimeType: fileMetadata.mimeType
      };

    } catch (error) {
      metrics.ipfsUploadsTotal
        .labels('error')
        .inc();

      logger.error('IPFS upload failed', {
        error: error.message,
        size: fileBuffer?.length,
        executionTime: Date.now() - startTime
      });
      throw error;
    }
  }

  async uploadJSON(jsonData, options = {}) {
    try {
      const jsonString = JSON.stringify(jsonData, null, options.pretty ? 2 : 0);
      const fileBuffer = Buffer.from(jsonString, 'utf8');

      const result = await this.uploadFile(fileBuffer, {
        ...options,
        mimeType: 'application/json',
        fileName: options.fileName || 'metadata.json'
      });

      logger.info('JSON uploaded to IPFS', {
        cid: result.cid,
        size: result.size,
        dataType: 'json'
      });

      return result;

    } catch (error) {
      logger.error('JSON upload to IPFS failed', {
        error: error.message,
        dataSize: JSON.stringify(jsonData).length
      });
      throw error;
    }
  }

  async retrieveFile(cid) {
    const startTime = Date.now();
    
    try {
      if (this.ipfsClient) {
        // Use real IPFS
        const chunks = [];
        for await (const chunk of this.ipfsClient.cat(cid)) {
          chunks.push(chunk);
        }
        
        const fileBuffer = Buffer.concat(chunks);
        
        logger.info('File retrieved from IPFS', {
          cid,
          size: fileBuffer.length,
          executionTime: Date.now() - startTime
        });

        return fileBuffer;
      } else {
        // Mock retrieval
        throw new Error('File not found in mock IPFS');
      }

    } catch (error) {
      logger.error('IPFS retrieval failed', {
        cid,
        error: error.message,
        executionTime: Date.now() - startTime
      });
      throw error;
    }
  }

  async pinFile(cid) {
    const startTime = Date.now();
    
    try {
      if (this.ipfsClient) {
        await this.ipfsClient.pin.add(cid);
      }

      // Update metadata
      const fileMetadata = this.pinnedFiles.get(cid);
      if (fileMetadata) {
        fileMetadata.pinned = true;
        fileMetadata.pinnedAt = new Date().toISOString();
      } else {
        // Create new metadata for external CID
        this.pinnedFiles.set(cid, {
          cid,
          pinned: true,
          pinnedAt: new Date().toISOString(),
          external: true
        });
      }

      logger.info('File pinned to IPFS', {
        cid,
        executionTime: Date.now() - startTime
      });

      return {
        cid,
        pinned: true,
        pinnedAt: new Date().toISOString()
      };

    } catch (error) {
      logger.error('IPFS pin failed', {
        cid,
        error: error.message,
        executionTime: Date.now() - startTime
      });
      throw error;
    }
  }

  async unpinFile(cid) {
    const startTime = Date.now();
    
    try {
      if (this.ipfsClient) {
        await this.ipfsClient.pin.rm(cid);
      }

      // Update metadata
      const fileMetadata = this.pinnedFiles.get(cid);
      if (fileMetadata) {
        fileMetadata.pinned = false;
        fileMetadata.unpinnedAt = new Date().toISOString();
      }

      logger.info('File unpinned from IPFS', {
        cid,
        executionTime: Date.now() - startTime
      });

      return {
        cid,
        unpinned: true,
        unpinnedAt: new Date().toISOString()
      };

    } catch (error) {
      logger.error('IPFS unpin failed', {
        cid,
        error: error.message,
        executionTime: Date.now() - startTime
      });
      throw error;
    }
  }

  async getPinStatus(cid) {
    try {
      const fileMetadata = this.pinnedFiles.get(cid);
      
      if (fileMetadata) {
        return {
          cid,
          pinned: fileMetadata.pinned,
          pinnedAt: fileMetadata.pinnedAt,
          size: fileMetadata.size,
          pinType: 'recursive'
        };
      }

      // Check with IPFS node if not in local metadata
      if (this.ipfsClient) {
        try {
          for await (const pin of this.ipfsClient.pin.ls({ paths: [cid] })) {
            return {
              cid,
              pinned: true,
              pinType: pin.type,
              external: true
            };
          }
        } catch {
          // Pin not found
        }
      }

      return {
        cid,
        pinned: false
      };

    } catch (error) {
      logger.error('Failed to get pin status', {
        cid,
        error: error.message
      });
      throw error;
    }
  }

  async listPinnedFiles(options = {}) {
    try {
      const { limit = 50, offset = 0 } = options;
      
      const allPinned = Array.from(this.pinnedFiles.values())
        .filter(file => file.pinned)
        .sort((a, b) => new Date(b.pinnedAt || b.uploadedAt) - new Date(a.pinnedAt || a.uploadedAt))
        .slice(offset, offset + limit);

      return {
        pins: allPinned,
        total: Array.from(this.pinnedFiles.values()).filter(f => f.pinned).length,
        limit,
        offset
      };

    } catch (error) {
      logger.error('Failed to list pinned files', {
        error: error.message
      });
      throw error;
    }
  }

  getGatewayUrl(cid, filename) {
    let url = `${config.ipfs.gatewayUrl}/ipfs/${cid}`;
    if (filename) {
      url += `?filename=${encodeURIComponent(filename)}`;
    }
    return url;
  }

  async getFileStats(cid) {
    try {
      if (this.ipfsClient) {
        const stats = await this.ipfsClient.files.stat(`/ipfs/${cid}`);
        return {
          cid,
          size: stats.size,
          blocks: stats.blocks,
          type: stats.type,
          cumulative: stats.cumulativeSize
        };
      } else {
        // Mock stats
        const fileMetadata = this.pinnedFiles.get(cid);
        return {
          cid,
          size: fileMetadata?.size || 0,
          blocks: 1,
          type: 'file',
          cumulative: fileMetadata?.size || 0
        };
      }

    } catch (error) {
      logger.error('Failed to get file stats', {
        cid,
        error: error.message
      });
      throw error;
    }
  }

  // Upload to Pinata as backup pinning service
  async uploadToPinata(fileBuffer, options = {}) {
    try {
      if (!config.ipfs.pinata.apiKey) {
        throw new Error('Pinata API key not configured');
      }

      const formData = new FormData();
      formData.append('file', new Blob([fileBuffer]), options.fileName || 'file');
      
      if (options.metadata) {
        formData.append('pinataMetadata', JSON.stringify({
          name: options.fileName,
          keyvalues: options.metadata
        }));
      }

      const response = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'pinata_api_key': config.ipfs.pinata.apiKey,
          'pinata_secret_api_key': config.ipfs.pinata.secretKey
        }
      });

      logger.info('File uploaded to Pinata', {
        cid: response.data.IpfsHash,
        size: response.data.PinSize
      });

      return {
        cid: response.data.IpfsHash,
        size: response.data.PinSize,
        timestamp: response.data.Timestamp,
        pinned: true,
        service: 'pinata'
      };

    } catch (error) {
      logger.error('Pinata upload failed', {
        error: error.message
      });
      throw error;
    }
  }

  generateMockCID() {
    // Generate a realistic looking CID
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = 'Qm';
    for (let i = 0; i < 44; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  validateCID(cid) {
    try {
      CID.parse(cid);
      return true;
    } catch {
      return false;
    }
  }

  // Get service health and statistics
  async getServiceHealth() {
    try {
      const health = {
        status: 'healthy',
        ipfsNode: 'disconnected',
        pinnedFiles: this.pinnedFiles.size,
        totalSize: 0
      };

      if (this.ipfsClient) {
        try {
          const version = await this.ipfsClient.version();
          health.ipfsNode = 'connected';
          health.version = version.version;
          health.status = 'healthy';
        } catch {
          health.ipfsNode = 'error';
          health.status = 'degraded';
        }
      }

      // Calculate total size
      for (const file of this.pinnedFiles.values()) {
        if (file.size) {
          health.totalSize += file.size;
        }
      }

      return health;

    } catch (error) {
      logger.error('Failed to get IPFS service health', {
        error: error.message
      });
      
      return {
        status: 'unhealthy',
        error: error.message
      };
    }
  }

  // Bulk operations
  async bulkPin(cids) {
    const results = [];
    
    for (const cid of cids) {
      try {
        const result = await this.pinFile(cid);
        results.push({ cid, success: true, result });
      } catch (error) {
        results.push({ cid, success: false, error: error.message });
      }
    }

    return results;
  }

  async bulkUnpin(cids) {
    const results = [];
    
    for (const cid of cids) {
      try {
        const result = await this.unpinFile(cid);
        results.push({ cid, success: true, result });
      } catch (error) {
        results.push({ cid, success: false, error: error.message });
      }
    }

    return results;
  }

  // Get service statistics
  getServiceStats() {
    const files = Array.from(this.pinnedFiles.values());
    const pinnedFiles = files.filter(f => f.pinned);
    
    return {
      totalFiles: files.length,
      pinnedFiles: pinnedFiles.length,
      totalSize: files.reduce((sum, f) => sum + (f.size || 0), 0),
      pinnedSize: pinnedFiles.reduce((sum, f) => sum + (f.size || 0), 0),
      averageFileSize: files.length > 0 ? Math.floor(files.reduce((sum, f) => sum + (f.size || 0), 0) / files.length) : 0,
      ipfsConnected: !!this.ipfsClient
    };
  }
}

// Create singleton instance
export const ipfsService = new IPFSService();
export default IPFSService;