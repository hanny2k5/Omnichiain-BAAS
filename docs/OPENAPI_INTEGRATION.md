# OpenAPI Integration Guide for OmniChain BaaS

This guide shows you exactly how OpenAPI is integrated into your OmniChain BaaS project and how to use it.

## 🎯 **What OpenAPI Provides for Your Project**

### **1. Automatic API Documentation**
- Interactive Swagger UI at `http://localhost:3000/api/v1/docs`
- Complete API reference with examples
- "Try it out" functionality for testing endpoints

### **2. SDK Generation**
- Auto-generate JavaScript, Python, Go, and other SDKs
- Type-safe client libraries with full IntelliSense support
- Consistent API contracts across all languages

### **3. API Validation**
- Request/response validation against schemas
- Automatic error handling for invalid requests
- OpenAPI-driven request validation middleware

## 📁 **OpenAPI Integration Structure in Your Project**

```
c:\Users\medha\OneDrive\Desktop\hackwithhyd\
├── 📁 docs/openapi/                    # OpenAPI specifications
│   ├── base.yaml                       # Base API configuration
│   ├── 📁 components/
│   │   └── schemas.yaml                # Data models & schemas
│   ├── 📁 paths/                       # API endpoint definitions
│   │   ├── health.yaml                 # Health check endpoints
│   │   ├── chains.yaml                 # Blockchain APIs  
│   │   └── contracts.yaml              # Smart contract APIs
│   └── 📁 generated/                   # Combined specifications
│       ├── openapi.json ✅             # Generated JSON spec
│       └── openapi.yaml ✅             # Generated YAML spec
├── 📁 src/
│   ├── 📁 middleware/
│   │   └── swagger.js ✅               # Swagger UI middleware
│   └── 📁 routes/
│       └── docs.js ✅                  # Documentation routes
└── build-openapi.js ✅                 # Build script
```

## 🚀 **How to Use OpenAPI in Your Project**

### **Step 1: Build the OpenAPI Specification**
```bash
# Generate the combined OpenAPI specification
npm run build:openapi
```

### **Step 2: Start the Backend Server**
```bash
# Start the development server
npm run dev

# Or start production server  
npm start
```

### **Step 3: Access API Documentation**

Once your server is running, you can access:

- **📖 Interactive API Docs**: http://localhost:3000/api/v1/docs
- **📄 OpenAPI JSON**: http://localhost:3000/api/v1/docs/openapi.json
- **📄 OpenAPI YAML**: http://localhost:3000/api/v1/docs/openapi.yaml
- **🏠 Documentation Home**: http://localhost:3000/api/v1/docs/api

## 🔧 **Available Commands**

```bash
# Build OpenAPI specification
npm run build:openapi

# Generate SDKs (requires OpenAPI spec to be built first)
npm run generate:sdk

# Start server with docs
npm run docs:serve

# View docs info
npm run docs
```

## 📊 **Current API Coverage**

Your OpenAPI specification currently includes:

### ✅ **Implemented Endpoints**
- **Health & Monitoring**: `/health`, `/ready`, `/alive`
- **Blockchain Networks**: `/chains`, `/chains/{chainId}`, `/chains/{chainId}/status`
- **Smart Contracts**: `/contracts/compile`, `/contracts/deploy`, `/contracts/{address}`

### 🔄 **Ready to Add**
- Gasless Transactions (EIP-2771)
- IPFS Storage APIs
- SQL-like Query Engine
- Analytics & Monitoring
- Webhooks & Events

## 🎨 **Swagger UI Customization**

The Swagger UI is customized with your brand colors:
- **Primary Color**: #2F80ED (OmniChain Blue)
- **Secondary Color**: #56CCF2 (Light Blue)
- **Custom CSS**: Matches your dashboard theme

## 🔐 **Authentication Integration**

The OpenAPI spec includes both authentication methods:
- **API Key**: `X-API-Key` header
- **Bearer Token**: `Authorization: Bearer <token>` header

## 📚 **Next Steps**

1. **Add More Endpoints**: Extend the `docs/openapi/paths/` directory with more API definitions
2. **Generate SDKs**: Use the OpenAPI Generator to create client libraries
3. **API Testing**: Use the Swagger UI to test your endpoints interactively
4. **Documentation**: The API docs automatically update when you add new endpoints

## 🛠️ **Development Workflow**

1. **Add new API endpoint** in your route files
2. **Document the endpoint** in the appropriate YAML file under `docs/openapi/paths/`
3. **Add data models** to `docs/openapi/components/schemas.yaml`
4. **Build specification**: `npm run build:openapi`
5. **Test in Swagger UI**: Access the interactive docs to test your new endpoint

Your OpenAPI integration is now fully functional and ready for production! 🎉