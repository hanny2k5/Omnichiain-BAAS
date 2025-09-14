import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load the OpenAPI specification
let swaggerDocument;
try {
  // Try to load the generated openapi.json first
  const openApiPath = path.join(__dirname, '../../docs/openapi/generated/openapi.json');
  swaggerDocument = JSON.parse(fs.readFileSync(openApiPath, 'utf8'));
} catch (error) {
  try {
    // Fallback to base YAML file
    const basePath = path.join(__dirname, '../../docs/openapi/base.yaml');
    swaggerDocument = YAML.load(basePath);
  } catch (yamlError) {
    console.error('Failed to load OpenAPI specification:', yamlError);
    swaggerDocument = {
      openapi: '3.0.3',
      info: {
        title: 'OmniChain BaaS API',
        version: '1.0.0',
        description: 'API documentation is not available. Please run `npm run build:openapi` to generate the specification.'
      },
      paths: {}
    };
  }
}

// Swagger UI options
const swaggerOptions = {
  explorer: true,
  swaggerOptions: {
    docExpansion: 'list',
    filter: true,
    showRequestDuration: true,
    tryItOutEnabled: true,
    requestInterceptor: (req) => {
      // Add API key header if available in localStorage
      if (typeof window !== 'undefined' && window.localStorage) {
        const apiKey = window.localStorage.getItem('omnichain_api_key');
        if (apiKey) {
          req.headers['X-API-Key'] = apiKey;
        }
      }
      return req;
    }
  },
  customCss: `
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info .title { color: #2F80ED; }
    .swagger-ui .scheme-container { 
      background: linear-gradient(135deg, #2F80ED 0%, #56CCF2 100%);
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .swagger-ui .btn.authorize { 
      background-color: #2F80ED;
      border-color: #2F80ED;
    }
    .swagger-ui .btn.authorize:hover { 
      background-color: #1565C0;
      border-color: #1565C0;
    }
  `,
  customSiteTitle: 'OmniChain BaaS API Documentation',
  customfavIcon: '/favicon.ico'
};

export { swaggerDocument, swaggerOptions, swaggerUi };