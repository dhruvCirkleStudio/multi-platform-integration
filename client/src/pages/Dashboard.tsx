import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Paper,
  Chip,
  Avatar,
  CircularProgress
} from '@mui/material';
import {
  MessageSquare,
  Users,
  Radio,
  ShoppingCart,
  Smartphone,
  Instagram,
  ArrowRight
} from 'lucide-react';
import api from '../api/axios';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [channels, setChannels] = useState<any[]>([]);
  const [recentConversations, setRecentConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [metricsRes, channelsRes, convsRes]: any[] = await Promise.all([
          api.get('/analytics/metrics'),
          api.get('/channels'),
          api.get('/conversations')
        ]);

        if (metricsRes.success) setMetrics(metricsRes.data);
        if (channelsRes.success) setChannels(channelsRes.data || []);
        if (convsRes.success) setRecentConversations((convsRes.data || []).slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            Multi-Platform Customer SaaS
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Unified Customer Messaging, Conversation, Automation & Commerce Control Plane
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="outlined" startIcon={<Radio size={18} />} onClick={() => navigate('/channels')}>
            Manage Channels
          </Button>
          <Button variant="contained" startIcon={<MessageSquare size={18} />} onClick={() => navigate('/conversations')} sx={{ bgcolor: '#6366f1' }}>
            Open Live Inbox
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Stats Cards */}
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    CONNECTED CHANNELS
                  </Typography>
                  <Radio size={20} color="#6366f1" />
                </Box>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                  {metrics?.connectedChannels || 0}
                </Typography>

                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Chip icon={<Smartphone size={12} />} label="WhatsApp" size="small" color="success" sx={{ fontSize: '0.65rem' }} />
                  <Chip icon={<Instagram size={12} />} label="Instagram" size="small" color="secondary" sx={{ fontSize: '0.65rem' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    TOTAL CONVERSATIONS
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

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    ACTIVE CUSTOMERS
                  </Typography>
                  <Users size={20} color="#6366f1" />
                </Box>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                  {metrics?.totalCustomers || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Across WhatsApp & Instagram
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">
                    COMMERCE REVENUE
                  </Typography>
                  <ShoppingCart size={20} color="#10B981" />
                </Box>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                  ${metrics?.totalRevenue || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total Orders: {metrics?.totalOrders || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Connected Channels Overview */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                  Connected Platforms Status
                </Typography>
                <Button size="small" onClick={() => navigate('/channels')}>
                  View All
                </Button>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {channels.map((ch) => {
                  const isWhatsApp = ch.platform === 'whatsapp';
                  return (
                    <Paper key={ch._id} variant="outlined" sx={{ p: 2, borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {isWhatsApp ? <Smartphone color="#25D366" size={24} /> : <Instagram color="#E1306C" size={24} />}
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {ch.accountName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {isWhatsApp ? ch.phoneNumber : `@${ch.username || ch.accountId}`}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip label={ch.status.toUpperCase()} size="small" color="success" sx={{ fontWeight: 'bold' }} />
                    </Paper>
                  );
                })}
              </Box>
            </Paper>
          </Grid>

          {/* Recent Conversations */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                  Recent Multi-Channel Activity
                </Typography>
                <Button size="small" endIcon={<ArrowRight size={16} />} onClick={() => navigate('/conversations')}>
                  Inbox
                </Button>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {recentConversations.map((conv) => (
                  <Paper key={conv._id} variant="outlined" sx={{ p: 1.5, borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar src={conv.customerId?.avatar} sx={{ bgcolor: '#6366f1' }}>
                        {conv.customerId?.name?.[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {conv.customerId?.name || 'Customer'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 200, display: 'block' }}>
                          {conv.lastMessageText}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      label={conv.platform.toUpperCase()}
                      size="small"
                      sx={{
                        bgcolor: conv.platform === 'whatsapp' ? 'rgba(37, 211, 102, 0.15)' : 'rgba(225, 48, 108, 0.15)',
                        color: conv.platform === 'whatsapp' ? '#25D366' : '#E1306C',
                        fontWeight: 'bold',
                        fontSize: '0.65rem'
                      }}
                    />
                  </Paper>
                ))}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
