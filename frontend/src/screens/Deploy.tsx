import { useState } from 'react';
import type { FC } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Chip,
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  RocketLaunch,
  CheckCircle,
  ArrowBack,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Deploy: FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deployResult, setDeployResult] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    contractName: '',
    sourceCode: '',
    chainId: 1,
    constructorArgs: '',
    optimizationRuns: 200,
  });

  const steps = ['Contract Code', 'Configuration', 'Deploy'];
  
  const supportedChains = [
    { id: 1, name: 'Ethereum Mainnet', symbol: 'ETH' },
    { id: 137, name: 'Polygon', symbol: 'MATIC' },
    { id: 56, name: 'BSC', symbol: 'BNB' },
    { id: 42161, name: 'Arbitrum', symbol: 'ETH' },
    { id: 10, name: 'Optimism', symbol: 'ETH' },
    { id: 8453, name: 'Base', symbol: 'ETH' },
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(prev => prev + 1);
    } else {
      handleDeploy();
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleDeploy = async () => {
    setLoading(true);
    
    // Simulate deployment process
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setDeployResult({
        address: '0x742d35Cc6065C6532Fe5E2c566c5Af1f2b43F9D3',
        txHash: '0x1234567890abcdef1234567890abcdef12345678901234567890abcdef123456',
        chainId: formData.chainId,
        gasUsed: 2450000,
        verified: true,
      });
      
      setActiveStep(3); // Success step
    } catch (error) {
      console.error('Deployment failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Contract Name"
                value={formData.contractName}
                onChange={(e) => handleInputChange('contractName', e.target.value)}
                placeholder="e.g., MyToken"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={12}
                label="Solidity Source Code"
                value={formData.sourceCode}
                onChange={(e) => handleInputChange('sourceCode', e.target.value)}
                placeholder="pragma solidity ^0.8.0;&#10;&#10;contract MyToken {&#10;    // Your contract code here&#10;}"
              />
            </Grid>
          </Grid>
        );
        
      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Target Blockchain</InputLabel>
                <Select
                  value={formData.chainId}
                  onChange={(e) => handleInputChange('chainId', e.target.value)}
                  label="Target Blockchain"
                >
                  {supportedChains.map((chain) => (
                    <MenuItem key={chain.id} value={chain.id}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip label={chain.symbol} size="small" />
                        {chain.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Optimization Runs"
                value={formData.optimizationRuns}
                onChange={(e) => handleInputChange('optimizationRuns', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Constructor Arguments (JSON)"
                value={formData.constructorArgs}
                onChange={(e) => handleInputChange('constructorArgs', e.target.value)}
                placeholder='["arg1", "arg2", 123]'
                helperText="Leave empty if no constructor arguments"
              />
            </Grid>
          </Grid>
        );
        
      case 2:
        return (
          <Box textAlign="center">
            <Typography variant="h6" gutterBottom>
              Ready to Deploy
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Review your contract configuration and click deploy to proceed.
            </Typography>
            
            <Card sx={{ mb: 3, textAlign: 'left' }}>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Contract Name
                    </Typography>
                    <Typography variant="body2">
                      {formData.contractName || 'Unnamed'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Target Chain
                    </Typography>
                    <Typography variant="body2">
                      {supportedChains.find(c => c.id === formData.chainId)?.name}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Optimization
                    </Typography>
                    <Typography variant="body2">
                      {formData.optimizationRuns} runs
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Constructor Args
                    </Typography>
                    <Typography variant="body2">
                      {formData.constructorArgs || 'None'}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Box>
        );
        
      default:
        return (
          <Box textAlign="center">
            <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Contract Deployed Successfully!
            </Typography>
            
            {deployResult && (
              <Card sx={{ mt: 3, textAlign: 'left' }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">
                        Contract Address
                      </Typography>
                      <Typography variant="body2" fontFamily="monospace">
                        {deployResult.address}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">
                        Transaction Hash
                      </Typography>
                      <Typography variant="body2" fontFamily="monospace">
                        {deployResult.txHash}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Gas Used
                      </Typography>
                      <Typography variant="body2">
                        {deployResult.gasUsed.toLocaleString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Verified
                      </Typography>
                      <Typography variant="body2">
                        {deployResult.verified ? 'Yes' : 'No'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
            
            <Box mt={3}>
              <Button
                variant="contained"
                onClick={() => navigate('/dashboard')}
                sx={{ mr: 2 }}
              >
                Back to Dashboard
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  setActiveStep(0);
                  setDeployResult(null);
                  setFormData({
                    contractName: '',
                    sourceCode: '',
                    chainId: 1,
                    constructorArgs: '',
                    optimizationRuns: 200,
                  });
                }}
              >
                Deploy Another
              </Button>
            </Box>
          </Box>
        );
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box display="flex" alignItems="center" mb={4}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/dashboard')}
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          <Box>
            <Typography variant="h4" fontWeight={700} color="text.primary">
              Deploy Smart Contract
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Deploy your smart contracts across multiple blockchains
            </Typography>
          </Box>
        </Box>

        <Card>
          <CardContent sx={{ p: 4 }}>
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {activeStep < 3 && (
              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  This is a demo deployment interface. In production, this would integrate with 
                  the OmniChain BaaS API for actual contract deployment.
                </Typography>
              </Alert>
            )}

            {renderStepContent(activeStep)}

            {activeStep < 3 && (
              <Box display="flex" justifyContent="space-between" mt={4}>
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={loading || (activeStep === 0 && (!formData.contractName || !formData.sourceCode))}
                  startIcon={loading ? <CircularProgress size={20} /> : 
                    activeStep === steps.length - 1 ? <RocketLaunch /> : null}
                >
                  {loading ? 'Deploying...' : activeStep === steps.length - 1 ? 'Deploy Contract' : 'Next'}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </Container>
  );
};

export default Deploy;