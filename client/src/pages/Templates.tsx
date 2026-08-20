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
  Paper,
  Divider
} from '@mui/material';
import { FileCode, Plus, Smartphone, Instagram } from 'lucide-react';
import api from '../api/axios';

interface Template {
  _id: string;
  name: string;
  category: string;
  language: string;
  body: string;
  channelSupport: {
    whatsapp: { supported: boolean; status: string };
    instagram: { supported: boolean; status: string };
  };
}

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    category: 'UTILITY',
    language: 'en',
    body: 'Hi {{customer.name}}, welcome to {{business.name}}!'
  });

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/templates');
      if (res.success) {
        setTemplates(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch templates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleCreate = async () => {
    setSubmitting(true);
    try {
      const res: any = await api.post('/templates', {
        ...formData,
        channelSupport: {
          whatsapp: { supported: true, status: 'APPROVED' },
          instagram: { supported: true, status: 'APPROVED' }
        }
      });
      if (res.success) {
        setOpenModal(false);
        fetchTemplates();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to create template');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FileCode color="#6366f1" /> Multi-Platform Templates
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage reusable message templates with dynamic variable placeholders
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => setOpenModal(true)}
          sx={{ bgcolor: '#6366f1', '&:hover': { bgcolor: '#4f46e5' } }}
        >
          Create Template
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {templates.map((tpl) => (
            <Grid item xs={12} md={6} key={tpl._id}>
              <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                      {tpl.name}
                    </Typography>
                    <Chip label={tpl.category} size="small" color="primary" sx={{ fontWeight: 'bold' }} />
                  </Box>

                  <Paper variant="outlined" sx={{ p: 2, my: 1.5, bgcolor: '#f8fafc', borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {tpl.body}
                    </Typography>
                  </Paper>

                  <Divider sx={{ my: 1.5 }} />

                  <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ display: 'block', mb: 1 }}>
                    Platform Approval Status:
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip
                      icon={<Smartphone size={12} />}
                      label={`WhatsApp: ${tpl.channelSupport?.whatsapp?.status || 'APPROVED'}`}
                      size="small"
                      color="success"
                    />
                    <Chip
                      icon={<Instagram size={12} />}
                      label={`Instagram: ${tpl.channelSupport?.instagram?.status || 'APPROVED'}`}
                      size="small"
                      color="secondary"
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Create Multi-Platform Message Template</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Template Name"
              placeholder="e.g. Order Shipping Confirmation"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <TextField
              select
              label="Category"
              fullWidth
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <MenuItem value="UTILITY">UTILITY</MenuItem>
              <MenuItem value="MARKETING">MARKETING</MenuItem>
              <MenuItem value="SERVICE">SERVICE</MenuItem>
            </TextField>

            <TextField
              label="Template Body"
              multiline
              rows={4}
              fullWidth
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              helperText="Use placeholders like {{customer.name}}, {{order.number}}, {{business.name}}"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={submitting || !formData.name} sx={{ bgcolor: '#6366f1' }}>
            {submitting ? <CircularProgress size={24} /> : 'Save Template'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
