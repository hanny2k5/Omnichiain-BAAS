import express from 'express';
import { requireScope } from '../middleware/auth.js';

const router = express.Router();

// Relay meta-transaction
router.post('/relay', requireScope(['gasless:write']), async (req, res) => {
  try {
    const { forwardRequest, signature, sponsorPolicyId } = req.body;

    // Validate required fields
    if (!forwardRequest || !signature) {
      return res.status(400).json({
        code: 'MISSING_REQUIRED_FIELDS',
        message: 'forwardRequest and signature are required',
        traceId: req.id
      });
    }

    // Validate forward request structure
    const requiredFields = ['from', 'to', 'value', 'gas', 'nonce', 'data'];
    for (const field of requiredFields) {
      if (!(field in forwardRequest)) {
        return res.status(400).json({
          code: 'INVALID_FORWARD_REQUEST',
          message: `Missing field in forwardRequest: ${field}`,
          traceId: req.id
        });
      }
    }

    // Check sponsor policy (mock implementation)
    if (sponsorPolicyId) {
      const policyValid = await validateSponsorPolicy(sponsorPolicyId, forwardRequest);
      if (!policyValid.valid) {
        return res.status(402).json({
          code: 'SPONSOR_POLICY_REJECT',
          message: policyValid.reason,
          details: {
            policyId: sponsorPolicyId,
            ...policyValid.details
          },
          traceId: req.id
        });
      }
    }

    // Mock relay execution - in real implementation, this would:
    // 1. Verify the signature using EIP-712
    // 2. Check nonce validity
    // 3. Submit transaction through trusted forwarder
    // 4. Monitor transaction status
    const relayResult = {
      relayed: true,
      txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
      forwarder: '0x9876543210987654321098765432109876543210',
      gasUsed: Math.floor(Math.random() * 50000) + 21000,
      effectiveGasPrice: '20000000000',
      sponsorPolicy: sponsorPolicyId || 'default',
      nonce: forwardRequest.nonce,
      status: 'pending'
    };

    req.logger.info('Meta-transaction relayed', {
      txHash: relayResult.txHash,
      from: forwardRequest.from,
      to: forwardRequest.to,
      sponsorPolicy: sponsorPolicyId
    });

    res.json(relayResult);

  } catch (error) {
    req.logger.error('Meta-transaction relay failed', { 
      error: error.message,
      from: req.body.forwardRequest?.from 
    });
    
    res.status(500).json({
      code: 'RELAY_ERROR',
      message: 'Failed to relay meta-transaction',
      traceId: req.id
    });
  }
});

// Get sponsor policies
router.get('/policies', requireScope(['gasless:read']), async (req, res) => {
  try {
    // Mock sponsor policies - in real implementation, fetch from database
    const policies = [
      {
        id: 'policy-free-tier',
        name: 'Free Tier',
        description: 'Basic gasless transactions for free tier users',
        limits: {
          dailyLimit: 100,
          monthlyLimit: 1000,
          maxGasLimit: 100000,
          maxValueWei: '0'
        },
        chains: [137, 56], // Polygon, BSC
        active: true,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'policy-premium',
        name: 'Premium Plan',
        description: 'Enhanced gasless transactions for premium users',
        limits: {
          dailyLimit: 1000,
          monthlyLimit: 10000,
          maxGasLimit: 500000,
          maxValueWei: '1000000000000000000' // 1 ETH
        },
        chains: [1, 137, 56, 42161, 10], // Ethereum, Polygon, BSC, Arbitrum, Optimism
        active: true,
        createdAt: '2024-01-01T00:00:00Z'
      }
    ];

    res.json({
      policies,
      total: policies.length
    });

  } catch (error) {
    req.logger.error('Failed to fetch sponsor policies', { error: error.message });
    
    res.status(500).json({
      code: 'POLICIES_FETCH_ERROR',
      message: 'Failed to fetch sponsor policies',
      traceId: req.id
    });
  }
});

// Create sponsor policy
router.post('/policies', requireScope(['gasless:admin']), async (req, res) => {
  try {
    const { name, description, limits, chains } = req.body;

    if (!name || !limits) {
      return res.status(400).json({
        code: 'MISSING_REQUIRED_FIELDS',
        message: 'name and limits are required',
        traceId: req.id
      });
    }

    // Mock policy creation
    const newPolicy = {
      id: `policy-${Date.now()}`,
      name,
      description: description || '',
      limits: {
        dailyLimit: limits.dailyLimit || 100,
        monthlyLimit: limits.monthlyLimit || 1000,
        maxGasLimit: limits.maxGasLimit || 100000,
        maxValueWei: limits.maxValueWei || '0'
      },
      chains: chains || [137],
      active: true,
      createdAt: new Date().toISOString(),
      createdBy: req.user.id
    };

    req.logger.info('Sponsor policy created', {
      policyId: newPolicy.id,
      name: newPolicy.name,
      createdBy: req.user.id
    });

    res.status(201).json(newPolicy);

  } catch (error) {
    req.logger.error('Failed to create sponsor policy', { 
      error: error.message,
      name: req.body.name 
    });
    
    res.status(500).json({
      code: 'POLICY_CREATE_ERROR',
      message: 'Failed to create sponsor policy',
      traceId: req.id
    });
  }
});

// Get relay status
router.get('/relay/:txHash/status', requireScope(['gasless:read']), async (req, res) => {
  try {
    const { txHash } = req.params;

    if (!/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
      return res.status(400).json({
        code: 'INVALID_TX_HASH',
        message: 'Invalid transaction hash format',
        traceId: req.id
      });
    }

    // Mock transaction status
    const statuses = ['pending', 'confirmed', 'failed'];
    const status = {
      txHash,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      blockNumber: status === 'confirmed' ? Math.floor(Math.random() * 1000000) + 18000000 : null,
      blockHash: status === 'confirmed' ? `0x${Math.random().toString(16).substr(2, 64)}` : null,
      gasUsed: Math.floor(Math.random() * 50000) + 21000,
      effectiveGasPrice: '20000000000',
      confirmations: status === 'confirmed' ? Math.floor(Math.random() * 100) + 1 : 0,
      updatedAt: new Date().toISOString()
    };

    res.json(status);

  } catch (error) {
    req.logger.error('Failed to fetch relay status', { 
      error: error.message,
      txHash: req.params.txHash 
    });
    
    res.status(500).json({
      code: 'STATUS_FETCH_ERROR',
      message: 'Failed to fetch relay status',
      traceId: req.id
    });
  }
});

// Helper function to validate sponsor policy
async function validateSponsorPolicy(policyId, forwardRequest) {
  // Mock validation - in real implementation, check against database and usage metrics
  if (policyId === 'policy-invalid') {
    return {
      valid: false,
      reason: 'Invalid sponsor policy',
      details: { policyId }
    };
  }

  // Check daily usage limit (mock)
  const dailyUsage = Math.floor(Math.random() * 1000);
  const dailyLimit = 1000;

  if (dailyUsage >= dailyLimit) {
    return {
      valid: false,
      reason: 'Daily limit exceeded',
      details: {
        dailyLimit,
        currentUsage: dailyUsage
      }
    };
  }

  // Check gas limit
  const gasLimit = parseInt(forwardRequest.gas, 10);
  const maxGasLimit = 500000;

  if (gasLimit > maxGasLimit) {
    return {
      valid: false,
      reason: 'Gas limit exceeds policy maximum',
      details: {
        maxGasLimit,
        requestedGas: gasLimit
      }
    };
  }

  return { valid: true };
}

export default router;