import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  MenuItem,
  TextField,
  CircularProgress
} from '@mui/material';
import { BarChart3, MessageSquare, GitFork, DollarSign, Smartphone, Instagram } from 'lucide-react';
import api from '../api/axios';

export default function Analytics() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState('all');

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/analytics/metrics', { params: { platform } });
      if (res.success) {
        setMetrics(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [platform]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <BarChart3 color="#6366f1" /> Cross-Platform Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Performance metrics across WhatsApp and Instagram channels
          </Typography>
        </Box>

        <TextField
          select
          size="small"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          sx={{ width: 200 }}
        >
          <MenuItem value="all">All Channels</MenuItem>
          <MenuItem value="whatsapp">WhatsApp Only</MenuItem>
          <MenuItem value="instagram">Instagram Only</MenuItem>
        </TextField>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Card 1: Total Conversations */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    CONVERSATIONS
                  </Typography>
                  <MessageSquare size={20} color="#6366f1" />
                </Box>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                  {metrics?.totalConversations || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Open: {metrics?.openConversations || 0} threads
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Card 2: Messages Volume */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    MESSAGES SENT/RCVD
                  </Typography>
                  <MessageSquare size={20} color="#25D366" />
                </Box>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                  {(metrics?.totalMessagesSent || 0) + (metrics?.totalMessagesReceived || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Sent: {metrics?.totalMessagesSent} | Rcvd: {metrics?.totalMessagesReceived}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Card 3: Automations Executions */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    AUTOMATION EXECUTIONS
                  </Typography>
                  <GitFork size={20} color="#6366f1" />
                </Box>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                  {metrics?.automationExecutions || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Active Flows: {metrics?.activeAutomations || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Card 4: Total Revenue */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    REVENUE GENERATED
                  </Typography>
                  <DollarSign size={20} color="#10B981" />
                </Box>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                  ${metrics?.totalRevenue || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Orders: {metrics?.totalOrders || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Platform Distribution */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                Channel Conversation Distribution
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderRadius: 2, bgcolor: 'rgba(37, 211, 102, 0.08)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Smartphone color="#25D366" />
                    <Typography variant="subtitle1" fontWeight="bold">
                      WhatsApp Conversations
                    </Typography>
                  </Box>
                  <Typography variant="h5" fontWeight="bold" color="#25D366">
                    {metrics?.platformBreakdown?.whatsapp || 0}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderRadius: 2, bgcolor: 'rgba(225, 48, 108, 0.08)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Instagram color="#E1306C" />
                    <Typography variant="subtitle1" fontWeight="bold">
                      Instagram Conversations
                    </Typography>
                  </Box>
                  <Typography variant="h5" fontWeight="bold" color="#E1306C">
                    {metrics?.platformBreakdown?.instagram || 0}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
