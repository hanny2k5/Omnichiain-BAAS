import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Error,
  Warning,
  Info,
} from '@mui/icons-material';

interface ChainHealthWidgetProps {
  chains: Array<{
    id: number;
    name: string;
    status: 'healthy' | 'degraded' | 'unhealthy';
    blockHeight: number;
    responseTime: number;
  }>;
  loading?: boolean;
}

const ChainHealthWidget = ({ chains, loading = false }: ChainHealthWidgetProps) => {
  const theme = useTheme();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle sx={{ color: theme.palette.success.main }} />;
      case 'degraded':
        return <Warning sx={{ color: theme.palette.warning.main }} />;
      case 'unhealthy':
        return <Error sx={{ color: theme.palette.error.main }} />;
      default:
        return <Info sx={{ color: theme.palette.info.main }} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'success';
      case 'degraded':
        return 'warning';
      case 'unhealthy':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="center" alignItems="center" height={200}>
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Chain Health Status
          </Typography>
          <Box display="flex" flexDirection="column" gap={2}>
            {chains.map((chain) => (
              <motion.div
                key={chain.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: chain.id * 0.1 }}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  p={2}
                  borderRadius={2}
                  sx={{
                    backgroundColor: theme.palette.background.default,
                    border: `1px solid ${theme.palette.divider}`,
                    transition: 'all 0.2s',
                    '&:hover': {
                      backgroundColor: theme.palette.action.hover,
                    },
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    {getStatusIcon(chain.status)}
                    <Box>
                      <Typography variant="body1" fontWeight={500}>
                        {chain.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Block #{chain.blockHeight.toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2" color="text.secondary">
                      {chain.responseTime}ms
                    </Typography>
                    <Chip
                      label={chain.status}
                      color={getStatusColor(chain.status) as any}
                      size="small"
                    />
                  </Box>
                </Box>
              </motion.div>
            ))}
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ChainHealthWidget;