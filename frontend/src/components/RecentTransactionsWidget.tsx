import {
  Card,
  CardContent,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  Chip,
  IconButton,
  useTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  OpenInNew,
  SwapHoriz,
  AccountBalanceWallet,
  Receipt,
} from '@mui/icons-material';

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

interface RecentTransactionsProps {
  transactions: Transaction[];
  loading?: boolean;
}

const RecentTransactionsWidget = ({ 
  transactions 
}: RecentTransactionsProps) => {
  const theme = useTheme();

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deployment':
        return <Receipt sx={{ color: theme.palette.primary.main }} />;
      case 'gasless':
        return <SwapHoriz sx={{ color: theme.palette.secondary.main }} />;
      case 'transfer':
        return <AccountBalanceWallet sx={{ color: theme.palette.success.main }} />;
      default:
        return <Receipt sx={{ color: theme.palette.text.secondary }} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatHash = (hash: string) => {
    return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
  };

  const formatTime = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">
              Recent Transactions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {transactions.length} total
            </Typography>
          </Box>
          
          <List sx={{ maxHeight: 400, overflow: 'auto' }}>
            {transactions.map((tx, index) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
              >
                <ListItem
                  sx={{
                    borderRadius: 2,
                    mb: 1,
                    backgroundColor: theme.palette.background.default,
                    '&:hover': {
                      backgroundColor: theme.palette.action.hover,
                    },
                  }}
                  secondaryAction={
                    <IconButton 
                      edge="end" 
                      size="small"
                      onClick={() => window.open(`https://etherscan.io/tx/${tx.hash}`, '_blank')}
                    >
                      <OpenInNew fontSize="small" />
                    </IconButton>
                  }
                >
                  <Box display="flex" alignItems="center" mr={2}>
                    {getTypeIcon(tx.type)}
                  </Box>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2" fontWeight={500}>
                          {formatHash(tx.hash)}
                        </Typography>
                        <Chip
                          label={tx.status}
                          color={getStatusColor(tx.status) as any}
                          size="small"
                        />
                      </Box>
                    }
                    secondary={
                      <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                        <Typography variant="caption" color="text.secondary">
                          {tx.chainName} • {formatTime(tx.timestamp)}
                        </Typography>
                        {tx.gasUsed && (
                          <Typography variant="caption" color="text.secondary">
                            • {tx.gasUsed.toLocaleString()} gas
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                </ListItem>
              </motion.div>
            ))}
          </List>
          
          {transactions.length === 0 && (
            <Box 
              display="flex" 
              flexDirection="column" 
              alignItems="center" 
              py={4}
              color="text.secondary"
            >
              <Receipt sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
              <Typography variant="body2">
                No recent transactions
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RecentTransactionsWidget;