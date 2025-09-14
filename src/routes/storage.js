import express from 'express';
import multer from 'multer';
import { requireScope } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow all file types for IPFS storage
    cb(null, true);
  }
});

// Upload file to IPFS
router.post('/ipfs/upload', requireScope(['storage:write']), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        code: 'NO_FILE_PROVIDED',
        message: 'No file provided for upload',
        traceId: req.id
      });
    }

    // Mock IPFS upload - in real implementation, use IPFS client
    const uploadResult = {
      cid: `Qm${Math.random().toString(36).substr(2, 44)}`,
      size: req.file.size,
      pinned: req.query.pin !== 'false',
      gatewayUrl: `https://gateway.omnichain.example.com/ipfs/Qm${Math.random().toString(36).substr(2, 44)}`,
      uploadedAt: new Date().toISOString(),
      fileName: req.file.originalname,
      mimeType: req.file.mimetype
    };

    req.logger.info('File uploaded to IPFS', {
      cid: uploadResult.cid,
      size: uploadResult.size,
      fileName: uploadResult.fileName,
      userId: req.user.id
    });

    res.json(uploadResult);

  } catch (error) {
    req.logger.error('IPFS upload failed', { 
      error: error.message,
      fileName: req.file?.originalname 
    });
    
    res.status(500).json({
      code: 'IPFS_UPLOAD_ERROR',
      message: 'Failed to upload file to IPFS',
      traceId: req.id
    });
  }
});

// Retrieve file from IPFS
router.get('/ipfs/:cid', async (req, res) => {
  try {
    const { cid } = req.params;

    // Validate CID format (basic validation)
    if (!cid.startsWith('Qm') && !cid.startsWith('bafy')) {
      return res.status(400).json({
        code: 'INVALID_CID',
        message: 'Invalid IPFS Content Identifier format',
        traceId: req.id
      });
    }

    // Mock file retrieval - in real implementation, fetch from IPFS
    // For demo, redirect to IPFS gateway
    const gatewayUrl = `https://gateway.omnichain.example.com/ipfs/${cid}`;
    
    res.redirect(302, gatewayUrl);

  } catch (error) {
    req.logger.error('IPFS retrieval failed', { 
      error: error.message,
      cid: req.params.cid 
    });
    
    res.status(500).json({
      code: 'IPFS_RETRIEVAL_ERROR',
      message: 'Failed to retrieve file from IPFS',
      traceId: req.id
    });
  }
});

// Unpin file from IPFS
router.delete('/ipfs/:cid', requireScope(['storage:write']), async (req, res) => {
  try {
    const { cid } = req.params;

    // Validate CID format
    if (!cid.startsWith('Qm') && !cid.startsWith('bafy')) {
      return res.status(400).json({
        code: 'INVALID_CID',
        message: 'Invalid IPFS Content Identifier format',
        traceId: req.id
      });
    }

    // Mock unpin operation
    const unpinResult = {
      unpinned: true,
      cid,
      unpinnedAt: new Date().toISOString()
    };

    req.logger.info('File unpinned from IPFS', {
      cid,
      userId: req.user.id
    });

    res.json(unpinResult);

  } catch (error) {
    req.logger.error('IPFS unpin failed', { 
      error: error.message,
      cid: req.params.cid 
    });
    
    res.status(500).json({
      code: 'IPFS_UNPIN_ERROR',
      message: 'Failed to unpin file from IPFS',
      traceId: req.id
    });
  }
});

// Get IPFS pin status
router.get('/ipfs/:cid/status', requireScope(['storage:read']), async (req, res) => {
  try {
    const { cid } = req.params;

    // Mock pin status
    const pinStatus = {
      cid,
      pinned: Math.random() > 0.1, // 90% chance of being pinned
      pinnedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      size: Math.floor(Math.random() * 10000000) + 1000,
      pinType: 'recursive',
      peers: Math.floor(Math.random() * 100) + 1
    };

    res.json(pinStatus);

  } catch (error) {
    req.logger.error('Failed to fetch IPFS pin status', { 
      error: error.message,
      cid: req.params.cid 
    });
    
    res.status(500).json({
      code: 'PIN_STATUS_ERROR',
      message: 'Failed to fetch pin status',
      traceId: req.id
    });
  }
});

// List pinned files
router.get('/ipfs/pins', requireScope(['storage:read']), async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    // Mock pinned files list
    const pinnedFiles = Array.from({ length: Math.min(parseInt(limit), 100) }, (_, i) => ({
      cid: `Qm${Math.random().toString(36).substr(2, 44)}`,
      size: Math.floor(Math.random() * 10000000) + 1000,
      pinnedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      fileName: `file_${i + parseInt(offset) + 1}.json`,
      mimeType: 'application/json'
    }));

    res.json({
      pins: pinnedFiles,
      total: Math.floor(Math.random() * 1000) + 100,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    req.logger.error('Failed to list pinned files', { error: error.message });
    
    res.status(500).json({
      code: 'PINS_LIST_ERROR',
      message: 'Failed to list pinned files',
      traceId: req.id
    });
  }
});

// Upload JSON metadata (common for NFTs)
router.post('/ipfs/json', requireScope(['storage:write']), async (req, res) => {
  try {
    const metadata = req.body;

    if (!metadata || typeof metadata !== 'object') {
      return res.status(400).json({
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON object',
        traceId: req.id
      });
    }

    // Mock JSON upload to IPFS
    const uploadResult = {
      cid: `Qm${Math.random().toString(36).substr(2, 44)}`,
      size: JSON.stringify(metadata).length,
      pinned: true,
      gatewayUrl: `https://gateway.omnichain.example.com/ipfs/Qm${Math.random().toString(36).substr(2, 44)}`,
      uploadedAt: new Date().toISOString(),
      contentType: 'application/json'
    };

    req.logger.info('JSON metadata uploaded to IPFS', {
      cid: uploadResult.cid,
      size: uploadResult.size,
      userId: req.user.id
    });

    res.json(uploadResult);

  } catch (error) {
    req.logger.error('JSON upload failed', { error: error.message });
    
    res.status(500).json({
      code: 'JSON_UPLOAD_ERROR',
      message: 'Failed to upload JSON to IPFS',
      traceId: req.id
    });
  }
});

export default router;