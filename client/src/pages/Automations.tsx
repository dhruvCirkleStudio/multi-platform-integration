import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Switch,
  Paper,
  FormGroup,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { GitFork, Plus, Smartphone, Instagram, Trash2, Edit } from 'lucide-react';
import api from '../api/axios';

interface Automation {
  _id: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive' | 'draft';
  channels: string[];
  trigger: {
    type: string;
    value: string;
  };
  actions: any[];
  executionCount: number;
}

export default function Automations() {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    channels: ['whatsapp', 'instagram'],
    triggerType: 'keyword',
    triggerValue: 'hi',
    actionType: 'send_message',
    actionMessage: 'Welcome to our store! How can we help you?'
  });

  const fetchAutomations = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/automations');
      if (res.success) {
        setAutomations(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch automations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutomations();
  }, []);

  const handleCreate = async () => {
    setSubmitting(true);
    try {
      let actions: any[] = [];
      if (formData.actionType === 'send_message') {
        actions = [{ type: 'send_message', message: formData.actionMessage }];
      } else if (formData.actionType === 'show_quick_replies') {
        actions = [
          { type: 'send_message', message: formData.actionMessage },
          {
            type: 'show_quick_replies',
            options: [
              { title: 'My Orders', payload: 'MY_ORDERS' },
              { title: 'Order Status', payload: 'ORDER_STATUS' },
              { title: 'Products', payload: 'PRODUCTS' },
              { title: 'Contact Support', payload: 'CONTACT_SUPPORT' }
            ]
          }
        ];
      } else if (formData.actionType === 'get_order_status') {
        actions = [{ type: 'get_order_status' }];
      }

      const res: any = await api.post('/automations', {
        name: formData.name,
        description: formData.description,
        status: 'active',
        channels: formData.channels,
        trigger: { type: formData.triggerType, value: formData.triggerValue },
        actions
      });

      if (res.success) {
        setOpenModal(false);
        fetchAutomations();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to create automation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (auto: Automation) => {
    const newStatus = auto.status === 'active' ? 'inactive' : 'active';
    try {
      await api.put(`/automations/${auto._id}`, { status: newStatus });
      fetchAutomations();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this automation flow?')) return;
    try {
      await api.delete(`/automations/${id}`);
      fetchAutomations();
    } catch (err: any) {
      alert(err.message || 'Failed to delete automation');
    }
  };

  const toggleChannelSelection = (ch: string) => {
    setFormData((prev) => {
      const exists = prev.channels.includes(ch);
      const updated = exists ? prev.channels.filter((c) => c !== ch) : [...prev.channels, ch];
      return { ...prev, channels: updated };
    });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GitFork color="#6366f1" /> Multi-Platform Automation Engine
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Configure platform-independent flows, keyword triggers, and e-commerce automated actions
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => setOpenModal(true)}
          sx={{ bgcolor: '#6366f1', '&:hover': { bgcolor: '#4f46e5' } }}
        >
          Create Automation
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {automations.map((auto) => (
            <Grid item xs={12} md={6} key={auto._id}>
              <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {auto.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {auto.description || 'Multi-channel customer automation flow'}
                      </Typography>
                    </Box>

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          checked={auto.status === 'active'}
                          onChange={() => handleToggleStatus(auto)}
                          color="primary"
                        />
                      }
                      label={
                        <Typography variant="caption" fontWeight="bold">
                          {auto.status.toUpperCase()}
                        </Typography>
                      }
                    />
                  </Box>

                  {/* Target Channels */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1.5 }}>
                    <Typography variant="caption" fontWeight="bold" color="text.secondary">
                      Channels:
                    </Typography>
                    {auto.channels.includes('whatsapp') && (
                      <Chip
                        icon={<Smartphone size={12} />}
                        label="WhatsApp"
                        size="small"
                        sx={{ bgcolor: 'rgba(37, 211, 102, 0.15)', color: '#25D366', fontWeight: 'bold' }}
                      />
                    )}
                    {auto.channels.includes('instagram') && (
                      <Chip
                        icon={<Instagram size={12} />}
                        label="Instagram"
                        size="small"
                        sx={{ bgcolor: 'rgba(225, 48, 108, 0.15)', color: '#E1306C', fontWeight: 'bold' }}
                      />
                    )}
                  </Box>

                  {/* Trigger Details */}
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8fafc', mb: 2 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ display: 'block' }}>
                      TRIGGER: {auto.trigger?.type.toUpperCase()}
                    </Typography>
                    <Typography variant="subtitle2" fontWeight="bold" color="primary.main">
                      "{auto.trigger?.value}"
                    </Typography>
                  </Paper>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">
                      Executions: <b>{auto.executionCount || 0} times</b>
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" startIcon={<Edit size={14} />} onClick={() => navigate(`/flows`)}>
                        Visual Builder
                      </Button>
                      <Button size="small" color="error" onClick={() => handleDelete(auto._id)}>
                        <Trash2 size={16} />
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {automations.length === 0 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                <GitFork size={48} color="#94a3b8" />
                <Typography variant="h6" fontWeight="bold" sx={{ mt: 2 }}>
                  No Automations Created
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Create automated flows to reply to customer keywords and provide automated order lookups.
                </Typography>
                <Button variant="contained" onClick={() => setOpenModal(true)} sx={{ bgcolor: '#6366f1' }}>
                  Create First Automation
                </Button>
              </Paper>
            </Grid>
          )}
        </Grid>
      )}

      {/* Create Automation Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Create Multi-Platform Automation Flow</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Flow Name"
              placeholder="e.g. Welcome & Order Status Flow"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <Typography variant="subtitle2" fontWeight="bold">
              Target Channels:
            </Typography>
            <FormGroup row>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.channels.includes('whatsapp')}
                    onChange={() => toggleChannelSelection('whatsapp')}
                  />
                }
                label="WhatsApp"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.channels.includes('instagram')}
                    onChange={() => toggleChannelSelection('instagram')}
                  />
                }
                label="Instagram"
              />
            </FormGroup>

            <TextField
              select
              label="Trigger Type"
              fullWidth
              value={formData.triggerType}
              onChange={(e) => setFormData({ ...formData, triggerType: e.target.value })}
            >
              <MenuItem value="keyword">Keyword (Contains)</MenuItem>
              <MenuItem value="exact_message">Exact Message Match</MenuItem>
              <MenuItem value="conversation_started">Conversation Started ("hi")</MenuItem>
              <MenuItem value="order_status">Order Status Query</MenuItem>
            </TextField>

            <TextField
              label="Trigger Keyword / Phrase"
              placeholder="e.g. hi, hello, order status"
              fullWidth
              value={formData.triggerValue}
              onChange={(e) => setFormData({ ...formData, triggerValue: e.target.value })}
            />

            <TextField
              select
              label="Action to Execute"
              fullWidth
              value={formData.actionType}
              onChange={(e) => setFormData({ ...formData, actionType: e.target.value })}
            >
              <MenuItem value="send_message">Send Text Message</MenuItem>
              <MenuItem value="show_quick_replies">Show Interactive Options / Quick Replies</MenuItem>
              <MenuItem value="get_order_status">Order Status Lookup (OrderService)</MenuItem>
            </TextField>

            {formData.actionType !== 'get_order_status' && (
              <TextField
                label="Message Response"
                multiline
                rows={3}
                fullWidth
                value={formData.actionMessage}
                onChange={(e) => setFormData({ ...formData, actionMessage: e.target.value })}
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={submitting || !formData.name} sx={{ bgcolor: '#6366f1' }}>
            {submitting ? <CircularProgress size={24} /> : 'Save Automation'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
