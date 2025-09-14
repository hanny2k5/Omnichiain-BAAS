# ⚡ Quick Start Guide - Get Running in 5 Minutes

This is the **fastest way** to get your OmniChain BaaS platform running and see what it can do.

## 🎯 **What You'll Have After 5 Minutes:**
- ✅ Complete blockchain platform running locally
- ✅ Beautiful dashboard to manage everything
- ✅ API server with 50+ blockchain networks
- ✅ Interactive API documentation
- ✅ Your first smart contract deployed

## 🚀 **Step-by-Step Setup**

### **Step 1: Open Terminal (30 seconds)**
```bash
# Navigate to your project folder
cd c:\Users\medha\OneDrive\Desktop\hackwithhyd
```

### **Step 2: Install Dependencies (2 minutes)**
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install SDK dependencies
cd sdk/js
npm install
cd ../..
```

### **Step 3: Start the Platform (1 minute)**
```bash
# Start database and cache services
docker-compose up -d postgres redis

# Start the API server
npm run dev &

# Start the dashboard (in new terminal window)
cd frontend
npm run dev
```

### **Step 4: Build API Documentation (30 seconds)**
```bash
# Generate OpenAPI documentation
npm run build:openapi
```

### **Step 5: Access Your Platform (30 seconds)**
Open these URLs in your browser:
- **🎨 Dashboard**: http://localhost:3001
- **📖 API Docs**: http://localhost:3000/api/v1/docs  
- **💚 Health Check**: http://localhost:3000/api/v1/health

## 🎉 **You're Done! Here's What to Try:**

### **🔥 Immediate Actions:**

#### **1. Explore the Dashboard (http://localhost:3001)**
- Click around the **Chain Health** widget
- Try the **"Start Deployment"** button
- View **Recent Transactions**
- Check **System Alerts**

#### **2. Test the API (http://localhost:3000/api/v1/docs)**
- Click **"Try it out"** on any endpoint
- Test the `/health` endpoint (no auth required)
- Explore the `/chains` endpoint
- See the interactive documentation

#### **3. Deploy Your First Smart Contract**
- Go to Dashboard → Click **"Start Deployment"**
- Fill in a simple contract:
```solidity
pragma solidity ^0.8.0;

contract HelloWorld {
    string public message = "Hello, OmniChain!";
    
    function setMessage(string memory _message) public {
        message = _message;
    }
}
```
- Choose **Polygon** (fastest and cheapest)
- Click **Deploy**

## 🆘 **Having Issues?**

### **🔧 Quick Fixes:**

#### **"Port already in use"**
```bash
# Kill processes on ports 3000 and 3001
taskkill /PID (Get-NetTCPConnection -LocalPort 3000).OwningProcess /F
taskkill /PID (Get-NetTCPConnection -LocalPort 3001).OwningProcess /F
```

#### **"Docker not running"**
- Start Docker Desktop application
- Wait for it to fully load (green icon)
- Try the docker-compose command again

#### **"Cannot find module"**
```bash
# Clean install dependencies
rm -rf node_modules
npm install
```

#### **"Database connection failed"**
```bash
# Restart database
docker-compose down
docker-compose up -d postgres redis
```

## 🎯 **Next Steps (After Your 5-Minute Setup):**

### **📚 Learn More:**
1. **Read the full guide**: `BEGINNER_GUIDE.md`
2. **Explore API documentation**: http://localhost:3000/api/v1/docs
3. **Try the JavaScript SDK**: Check `sdk/js/` folder
4. **View example contracts**: In the deploy interface

### **🚀 Build Something:**
1. **Create a simple dApp** using the JavaScript SDK
2. **Connect to multiple blockchains**
3. **Upload files to IPFS** 
4. **Set up gasless transactions**

### **🌟 Production Ready:**
1. **Set up API keys** for authentication
2. **Configure environment variables**
3. **Deploy to cloud** (AWS, GCP, Azure)
4. **Monitor with analytics**

## 🎊 **Congratulations!**

You now have a **production-grade blockchain platform** running locally! 

This is the same technology that powers enterprise blockchain applications, and you set it up in just 5 minutes.

**What's powerful about what you just built:**
- 🌐 **50+ Blockchain Networks** at your fingertips
- 🔥 **Smart Contract Deployment** without complex setup
- ⚡ **Gasless Transactions** for better user experience  
- 📦 **Decentralized Storage** with IPFS
- 🔍 **SQL-like Querying** of blockchain data
- 🛡️ **Enterprise Security** and monitoring

**Ready to build the future of decentralized applications!** 🚀