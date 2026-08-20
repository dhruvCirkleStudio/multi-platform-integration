import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Divider,
  Paper
} from '@mui/material';
import { Radio, Plus, CheckCircle, XCircle, Smartphone, Instagram, Trash2, Zap } from 'lucide-react';
import api from '../api/axios';

interface ChannelAccount {
  _id: string;
  platform: 'whatsapp' | 'instagram';
  accountId: string;
  accountName: string;
  phoneNumber?: string;
  username?: string;
  status: 'connected' | 'disconnected' | 'error';
  capabilities: {
    textMessage: boolean;
    imageMessage: boolean;
    quickReplies: boolean;
    buttons: boolean;
    persistentMenu: boolean;
    templates: boolean;
    iceBreakers: boolean;
  };
  createdAt: string;
}

export default function Channels() {
  const [channels, setChannels] = useState<ChannelAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    platform: 'whatsapp',
    accountName: '',
    accountId: '',
    phoneNumber: '',
    username: '',
    accessToken: ''
  });

  const fetchChannels = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/channels');
      if (res.success) {
        setChannels(res.data || []);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load channels');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChannels();
  }, []);

  const handleConnect = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res: any = await api.post('/channels/connect', formData);
      if (res.success) {
        setOpenModal(false);
        setFormData({
          platform: 'whatsapp',
          accountName: '',
          accountId: '',
          phoneNumber: '',
          username: '',
          accessToken: ''
        });
        fetchChannels();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect channel');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisconnect = async (id: string) => {
    if (!window.confirm('Are you sure you want to disconnect this channel?')) return;
    try {
      await api.delete(`/channels/${id}`);
      fetchChannels();
    } catch (err: any) {
      alert(err.message || 'Failed to disconnect channel');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Radio color="#6366f1" /> Channels & Integrations
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Connect and manage multi-platform customer communication accounts
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => setOpenModal(true)}
          sx={{ bgcolor: '#6366f1', '&:hover': { bgcolor: '#4f46e5' } }}
        >
          Connect Channel
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Channel Cards */}
          {channels.map((channel) => {
            const isWhatsApp = channel.platform === 'whatsapp';
            return (
              <Grid item xs={12} md={6} key={channel._id}>
                <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: '12px',
                            bgcolor: isWhatsApp ? 'rgba(37, 211, 102, 0.1)' : 'rgba(225, 48, 108, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isWhatsApp ? '#25D366' : '#E1306C'
                          }}
                        >
                          {isWhatsApp ? <Smartphone size={24} /> : <Instagram size={24} />}
                        </Box>
                        <Box>
                          <Typography variant="h6" fontWeight="bold">
                            {channel.accountName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {isWhatsApp ? channel.phoneNumber : `@${channel.username || channel.accountId}`}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        icon={channel.status === 'connected' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                        label={channel.status.toUpperCase()}
                        size="small"
                        color={channel.status === 'connected' ? 'success' : 'error'}
                        sx={{ fontWeight: 'bold' }}
                      />
                    </Box>

                    <Divider sx={{ my: 1.5 }} />

                    {/* Capabilities Badges */}
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Zap size={16} color="#6366f1" /> Channel Capabilities:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mb: 2 }}>
                      <Chip label="Text" size="small" variant="outlined" color="primary" />
                      <Chip label="Images" size="small" variant="outlined" color="primary" />
                      {channel.capabilities?.quickReplies && <Chip label="Quick Replies" size="small" color="secondary" />}
                      {channel.capabilities?.buttons && <Chip label="Interactive Buttons" size="small" color="secondary" />}
                      {channel.capabilities?.templates && <Chip label="Message Templates" size="small" color="info" />}
                      {channel.capabilities?.persistentMenu && <Chip label="Persistent Menu" size="small" color="warning" />}
                      {channel.capabilities?.iceBreakers && <Chip label="Ice Breakers" size="small" color="warning" />}
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<Trash2 size={16} />}
                        onClick={() => handleDisconnect(channel._id)}
                      >
                        Disconnect
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}

          {channels.length === 0 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3, bgcolor: '#ffffff' }}>
                <Radio size={48} color="#94a3b8" />
                <Typography variant="h6" fontWeight="bold" sx={{ mt: 2 }}>
                  No Channels Connected
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Connect your WhatsApp Business API or Instagram Graph API account to start managing conversations.
                </Typography>
                <Button variant="contained" onClick={() => setOpenModal(true)} sx={{ bgcolor: '#6366f1' }}>
                  Connect Your First Channel
                </Button>
              </Paper>
            </Grid>
          )}
        </Grid>
      )}

      {/* Connect Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Connect New Platform Channel</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              select
              label="Select Messaging Platform"
              fullWidth
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
            >
              <MenuItem value="whatsapp">Meta WhatsApp Business API</MenuItem>
              <MenuItem value="instagram">Meta Instagram Messaging API</MenuItem>
            </TextField>

            <TextField
              label="Account Name / Business Label"
              placeholder="e.g. ABC Store WhatsApp Main"
              fullWidth
              value={formData.accountName}
              onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
            />

            <TextField
              label={formData.platform === 'whatsapp' ? 'Phone Number ID / Account ID' : 'Instagram User ID'}
              placeholder="e.g. 1092837465"
              fullWidth
              value={formData.accountId}
              onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
            />

            {formData.platform === 'whatsapp' ? (
              <TextField
                label="WhatsApp Phone Number"
                placeholder="+1 (555) 019-2834"
                fullWidth
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              />
            ) : (
              <TextField
                label="Instagram Username"
                placeholder="abcstore"
                fullWidth
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            )}

            <TextField
              label="Access Token / Secret Credential"
              type="password"
              placeholder="EAAG..."
              fullWidth
              value={formData.accessToken}
              onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
              helperText="Stored securely on the backend server. Never exposed to frontend."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleConnect}
            disabled={submitting || !formData.accountName || !formData.accountId}
            sx={{ bgcolor: '#6366f1' }}
          >
            {submitting ? <CircularProgress size={24} /> : 'Save & Connect Channel'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
