import {
  Card,
  CardContent,
  Typography,
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
} from '@mui/material';
import { motion } from 'framer-motion';
import { Warning, Error, Info, CheckCircle } from '@mui/icons-material';

interface AlertsPanelProps {
  alerts: Array<{
    id: string;
    type: 'error' | 'warning' | 'info' | 'success';
    title: string;
    message: string;
    timestamp: Date;
    resolved: boolean;
  }>;
}

const AlertsPanel = ({ alerts }: AlertsPanelProps) => {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return <Error color="error" />;
      case 'warning': return <Warning color="warning" />;
      case 'success': return <CheckCircle color="success" />;
      default: return <Info color="info" />;
    }
  };

  const activeAlerts = alerts.filter(alert => !alert.resolved);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
    >
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            System Alerts
          </Typography>
          
          {activeAlerts.length === 0 ? (
            <Box textAlign="center" py={4} color="text.secondary">
              <CheckCircle sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
              <Typography variant="body2">All systems operational</Typography>
            </Box>
          ) : (
            <List>
              {activeAlerts.slice(0, 5).map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.1 }}
                >
                  <ListItem>
                    <ListItemIcon>
                      {getAlertIcon(alert.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={alert.title}
                      secondary={alert.message}
                    />
                    <Chip
                      label={alert.type}
                      color={alert.type as any}
                      size="small"
                    />
                  </ListItem>
                </motion.div>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AlertsPanel;