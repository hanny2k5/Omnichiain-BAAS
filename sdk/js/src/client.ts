import axios, { AxiosInstance, AxiosError } from 'axios';
import { APIConfig, APIError } from './types';

export class APIClient {
  private client: AxiosInstance;
  private config: APIConfig;

  constructor(config: APIConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey && { 'X-API-Key': config.apiKey }),
        ...(config.bearerToken && { 'Authorization': `Bearer ${config.bearerToken}` })
      }
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add request ID for tracing
        config.headers['X-Request-ID'] = this.generateRequestId();
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (this.shouldRetry(error) && this.config.retries && this.config.retries > 0) {
          return this.retryRequest(error);
        }
        return Promise.reject(this.transformError(error));
      }
    );
  }

  private shouldRetry(error: AxiosError): boolean {
    if (!error.response) return true; // Network error
    
    const status = error.response.status;
    return status >= 500 || status === 429; // Server error or rate limit
  }

  private async retryRequest(error: AxiosError): Promise<any> {
    const config = error.config;
    if (!config) return Promise.reject(error);

    // Exponential backoff
    const delay = Math.min(1000 * Math.pow(2, (config as any).__retryCount || 0), 10000);
    await new Promise(resolve => setTimeout(resolve, delay));

    (config as any).__retryCount = ((config as any).__retryCount || 0) + 1;
    
    if ((config as any).__retryCount > (this.config.retries || 3)) {
      return Promise.reject(this.transformError(error));
    }

    return this.client.request(config);
  }

  private transformError(error: AxiosError): APIError {
    if (error.response?.data) {
      const errorData = error.response.data as any;
      return {
        code: errorData.code || 'UNKNOWN_ERROR',
        message: errorData.message || 'An unknown error occurred',
        details: errorData.details,
        traceId: errorData.traceId || 'unknown'
      };
    }

    return {
      code: 'NETWORK_ERROR',
      message: error.message || 'Network error occurred',
      traceId: 'unknown'
    };
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.client.get(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete(url);
    return response.data;
  }

  async upload<T>(url: string, file: File | Buffer, additionalData?: any): Promise<T> {
    const formData = new FormData();
    
    if (typeof File !== 'undefined' && file instanceof File) {
      // Browser environment
      formData.append('file', file);
    } else if (Buffer.isBuffer(file)) {
      // Node.js environment
      formData.append('file', new Blob([file]));
    } else {
      // Fallback
      formData.append('file', file as any);
    }

    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    const response = await this.client.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data;
  }
}