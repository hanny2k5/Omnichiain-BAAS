import { useState, useEffect } from 'react';
import type { FC } from 'react';
import {
  Box,
  Grid,
  Typography,
  Container,
  Fab,
  useTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import { Refresh } from '@mui/icons-material';
import ChainHealthWidget from '../components/ChainHealthWidget';
import RecentTransactionsWidget from '../components/RecentTransactionsWidget';
import DeployContractCTA from '../components/DeployContractCTA';
import AlertsPanel from '../components/AlertsPanel';

interface Chain {
  id: number;
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  blockHeight: number;
  responseTime: number;
}

interface Transaction {
  id: string;
  hash: string;
  type: 'deployment' | 'gasless' | 'transfer' | 'contract';
  chainId: number;
  chainName: string;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: Date;
  gasUsed?: number;
  value?: string;
}

interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: Date;
  resolved: boolean;
}

interface DashboardData {
  chains: Chain[];
  transactions: Transaction[];
  alerts: Alert[];
}

const Dashboard: FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData>({
    chains: [],
    transactions: [],
    alerts: []
  });

  useEffect(() => {
    // Simulate API calls
    const loadDashboardData = async () => {
      setLoading(true);
      
      // Mock data
      setTimeout(() => {
        setData({
          chains: [
            { id: 1, name: 'Ethereum', status: 'healthy', blockHeight: 18500000, responseTime: 150 },
            { id: 137, name: 'Polygon', status: 'healthy', blockHeight: 50000000, responseTime: 80 },
            { id: 56, name: 'BSC', status: 'degraded', blockHeight: 32000000, responseTime: 300 },
            { id: 42161, name: 'Arbitrum', status: 'healthy', blockHeight: 150000000, responseTime: 120 },
          ],
          transactions: [
            {
              id: '1',
              hash: '0x1234567890abcdef1234567890abcdef12345678',
              type: 'deployment',
              chainId: 137,
              chainName: 'Polygon',
              status: 'confirmed',
              timestamp: new Date(Date.now() - 300000),
              gasUsed: 450000
            },
            {
              id: '2',
              hash: '0xabcdef1234567890abcdef1234567890abcdef12',
              type: 'gasless',
              chainId: 1,
              chainName: 'Ethereum',
              status: 'pending',
              timestamp: new Date(Date.now() - 120000),
              gasUsed: 21000
            }
          ],
          alerts: [
            {
              id: '1',
              type: 'warning',
              title: 'BSC Network Degraded',
              message: 'Response times elevated on BSC network',
              timestamp: new Date(Date.now() - 600000),
              resolved: false
            }
          ]
        });
        setLoading(false);
      }, 1000);
    };

    loadDashboardData();
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Box>
            <Typography variant="h4" fontWeight={700} color="text.primary">
              Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Monitor your multi-chain infrastructure and deployments
            </Typography>
          </Box>
          
          <Box display="flex" gap={2}>
            <Fab
              size="small"
              color="primary"
              onClick={handleRefresh}
              sx={{
                '&:hover': {
                  transform: 'rotate(180deg)',
                  transition: 'transform 0.3s',
                },
              }}
            >
              <Refresh />
            </Fab>
          </Box>
        </Box>
      </motion.div>

      <Grid container spacing={3}>
        {/* Chain Health */}
        <Grid item xs={12} md={6}>
          <ChainHealthWidget chains={data.chains} loading={loading} />
        </Grid>

        {/* Deploy CTA */}
        <Grid item xs={12} md={6}>
          <DeployContractCTA />
        </Grid>

        {/* Recent Transactions */}
        <Grid item xs={12} md={8}>
          <RecentTransactionsWidget transactions={data.transactions} loading={loading} />
        </Grid>

        {/* Alerts Panel */}
        <Grid item xs={12} md={4}>
          <AlertsPanel alerts={data.alerts} />
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Grid container spacing={2}>
              {[
                { title: 'Total Deployments', value: '1,234', change: '+12%' },
                { title: 'Gasless Transactions', value: '45.6K', change: '+8%' },
                { title: 'IPFS Files', value: '89.2K', change: '+15%' },
                { title: 'Active Chains', value: '6', change: '0%' },
              ].map((stat) => (
                <Grid item xs={12} sm={6} md={3} key={stat.title}>
                  <Box
                    p={3}
                    borderRadius={2}
                    sx={{
                      backgroundColor: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      textAlign: 'center',
                    }}
                  >
                    <Typography variant="h4" fontWeight={700} color="primary">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                    <Typography variant="caption" color="success.main">
                      {stat.change}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </motion.div>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;