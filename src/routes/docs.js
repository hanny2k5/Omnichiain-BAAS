import express from 'express';
import { swaggerUi, swaggerDocument, swaggerOptions } from '../middleware/swagger.js';

const router = express.Router();

// Serve Swagger UI
router.use('/docs', swaggerUi.serve);
router.get('/docs', swaggerUi.setup(swaggerDocument, swaggerOptions));

// Serve OpenAPI JSON specification
router.get('/docs/openapi.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerDocument);
});

// Serve OpenAPI YAML specification
router.get('/docs/openapi.yaml', (req, res) => {
  res.setHeader('Content-Type', 'application/x-yaml');
  try {
    const YAML = require('yamljs');
    const yamlStr = YAML.stringify(swaggerDocument, 4);
    res.send(yamlStr);
  } catch (error) {
    res.status(500).json({ error: 'Failed to convert to YAML' });
  }
});

// API documentation landing page
router.get('/docs/api', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>OmniChain BaaS API Documentation</title>
        <style>
            body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                margin: 0;
                padding: 0;
                background: linear-gradient(135deg, #2F80ED 0%, #56CCF2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .container {
                background: white;
                border-radius: 16px;
                padding: 3rem;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
                text-align: center;
                max-width: 600px;
            }
            h1 {
                color: #2F80ED;
                margin-bottom: 1rem;
                font-size: 2.5rem;
                font-weight: 700;
            }
            p {
                color: #6B7280;
                margin-bottom: 2rem;
                font-size: 1.1rem;
                line-height: 1.6;
            }
            .links {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1rem;
                margin-top: 2rem;
            }
            .link {
                display: block;
                padding: 1rem 1.5rem;
                background: linear-gradient(135deg, #2F80ED, #56CCF2);
                color: white;
                text-decoration: none;
                border-radius: 8px;
                font-weight: 600;
                transition: transform 0.2s;
            }
            .link:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 20px rgba(47, 128, 237, 0.3);
            }
            .secondary {
                background: #F8FAFC;
                color: #2F80ED;
                border: 2px solid #E2E8F0;
            }
            .secondary:hover {
                background: #F1F5F9;
                box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
            }
            .features {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1rem;
                margin: 2rem 0;
                text-align: left;
            }
            .feature {
                padding: 1rem;
                background: #F8FAFC;
                border-radius: 8px;
                border-left: 4px solid #2F80ED;
            }
            .feature h3 {
                margin: 0 0 0.5rem 0;
                color: #2F80ED;
                font-size: 1rem;
            }
            .feature p {
                margin: 0;
                font-size: 0.9rem;
                color: #6B7280;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 OmniChain BaaS API</h1>
            <p>
                Production-grade Blockchain as a Service platform providing unified APIs for 50+ blockchain networks.
                Deploy smart contracts, execute gasless transactions, store data decentralized, and access analytics with enterprise-grade reliability.
            </p>
            
            <div class="features">
                <div class="feature">
                    <h3>🔗 Multi-Chain Support</h3>
                    <p>Ethereum, Polygon, BSC, Arbitrum, Optimism, Base + 44 more</p>
                </div>
                <div class="feature">
                    <h3>⚡ Gasless Transactions</h3>
                    <p>EIP-2771 meta-transactions with sponsor policies</p>
                </div>
                <div class="feature">
                    <h3>📦 Smart Contracts</h3>
                    <p>Deploy and verify contracts across multiple chains</p>
                </div>
                <div class="feature">
                    <h3>🗄️ IPFS Storage</h3>
                    <p>Decentralized storage with pinning and CDN</p>
                </div>
            </div>
            
            <div class="links">
                <a href="/api/v1/docs" class="link">📖 Interactive API Docs</a>
                <a href="/api/v1/docs/openapi.json" class="link secondary">📄 OpenAPI Spec</a>
            </div>
            
            <p style="margin-top: 2rem; font-size: 0.9rem;">
                Need help? Check out our 
                <a href="https://github.com/omnichainbaas/docs" style="color: #2F80ED;">documentation</a> 
                or contact 
                <a href="mailto:support@omnichain.baas.com" style="color: #2F80ED;">support</a>
            </p>
        </div>
    </body>
    </html>
  `);
});

export default router;