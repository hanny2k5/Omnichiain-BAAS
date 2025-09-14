import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  useTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  RocketLaunch,
  Code,
  Timeline,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

interface DeployContractCTAProps {
  onDeploy?: () => void;
}

const DeployContractCTA = ({ onDeploy }: DeployContractCTAProps) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [isClicked, setIsClicked] = useState(false);

  const handleDeployClick = () => {
    console.log('Deploy button clicked!'); // Debug log
    setIsClicked(true);
    
    if (onDeploy) {
      console.log('Calling onDeploy callback');
      onDeploy();
    } else {
      console.log('Navigating to /deploy route');
      // Add a small delay for visual feedback
      setTimeout(() => {
        navigate('/deploy');
        setIsClicked(false); // Reset state after navigation
      }, 200);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      <Card
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -20,
            right: -20,
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.1)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.05)',
          }}
        />
        
        <CardContent sx={{ position: 'relative', zIndex: 1 }}>
          <Box display="flex" alignItems="center" mb={2}>
            <RocketLaunch sx={{ fontSize: 32, mr: 1 }} />
            <Typography variant="h6" fontWeight={600}>
              Deploy Smart Contract
            </Typography>
          </Box>
          
          <Typography variant="body2" sx={{ opacity: 0.9, mb: 3 }}>
            Deploy your smart contracts across multiple blockchains with just a few clicks. 
            Support for 50+ networks with automatic verification.
          </Typography>
          
          <Box display="flex" gap={2} mb={3}>
            <Box display="flex" alignItems="center" gap={1}>
              <Code sx={{ fontSize: 16 }} />
              <Typography variant="caption">
                Auto Compile
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Timeline sx={{ fontSize: 16 }} />
              <Typography variant="caption">
                Multi-Chain
              </Typography>
            </Box>
          </Box>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={isClicked ? { scale: [1, 0.95, 1] } : {}}
            transition={{ duration: 0.2 }}
          >
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleDeployClick}
              disabled={isClicked}
              sx={{
                backgroundColor: isClicked ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                fontWeight: 600,
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
                },
                '&:disabled': {
                  color: 'rgba(255, 255, 255, 0.7)',
                },
              }}
            >
              {isClicked ? 'Opening Deploy Interface...' : 'Start Deployment'}
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DeployContractCTA;