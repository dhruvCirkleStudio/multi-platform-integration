import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  TextField,
  InputAdornment,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  Divider,
  Button
} from '@mui/material';
import { Users, Search, Smartphone, Instagram, ShoppingBag, Clock, MessageSquare } from 'lucide-react';
import api from '../api/axios';

interface CustomerIdentity {
  platform: 'whatsapp' | 'instagram';
  externalUserId: string;
  username?: string;
  displayName?: string;
  phoneNumber?: string;
}

interface Customer {
  _id: string;
  name: string;
  phone?: string;
  email?: string;
  avatar?: string;
  tags: string[];
  identities: CustomerIdentity[];
  updatedAt: string;
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [timelineData, setTimelineData] = useState<any>(null);
  const [timelineLoading, setTimelineLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/customers', { params: { search } });
      if (res.success) {
        setCustomers(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const handleOpenTimeline = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setTimelineLoading(true);
    try {
      const res: any = await api.get(`/customers/${customer._id}/timeline`);
      if (res.success) {
        setTimelineData(res.data);
      }
    } catch (err) {
      console.error('Failed to load customer timeline:', err);
    } finally {
      setTimelineLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Users color="#6366f1" /> Universal Customer Directory
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage customer identities and cross-platform interaction history
          </Typography>
        </Box>

        <TextField
          size="small"
          placeholder="Search customer name, phone, or handle..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={18} />
              </InputAdornment>
            )
          }}
          sx={{ width: 320 }}
        />
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Connected Platforms</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Tags</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Last Active</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((c) => (
                <TableRow key={c._id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar src={c.avatar} sx={{ bgcolor: '#6366f1' }}>
                        {c.name?.[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {c.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {c.phone || c.email || 'No primary contact'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.8 }}>
                      {c.identities?.map((id, idx) => (
                        <Chip
                          key={idx}
                          icon={id.platform === 'whatsapp' ? <Smartphone size={12} /> : <Instagram size={12} />}
                          label={id.platform === 'whatsapp' ? id.phoneNumber : `@${id.username || id.externalUserId}`}
                          size="small"
                          sx={{
                            bgcolor: id.platform === 'whatsapp' ? 'rgba(37, 211, 102, 0.15)' : 'rgba(225, 48, 108, 0.15)',
                            color: id.platform === 'whatsapp' ? '#25D366' : '#E1306C',
                            fontWeight: 'bold',
                            fontSize: '0.7rem'
                          }}
                        />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {c.tags?.map((tag, idx) => (
                        <Chip key={idx} label={tag} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(c.updatedAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined" onClick={() => handleOpenTimeline(c)}>
                      View Timeline
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {customers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">No customers found</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Unified Timeline Dialog */}
      <Dialog open={Boolean(selectedCustomer)} onClose={() => setSelectedCustomer(null)} maxWidth="md" fullWidth>
        <DialogTitle fontWeight="bold">
          Customer Timeline: {selectedCustomer?.name}
        </DialogTitle>
        <DialogContent dividers>
          {timelineLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : timelineData ? (
            <Grid container spacing={3}>
              {/* Left Column: Info & Connected Identities */}
              <Grid item xs={12} md={4}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Avatar src={selectedCustomer?.avatar} sx={{ width: 56, height: 56, mb: 1, bgcolor: '#6366f1' }}>
                    {selectedCustomer?.name?.[0]}
                  </Avatar>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {selectedCustomer?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                    Phone: {selectedCustomer?.phone || 'N/A'}
                  </Typography>

                  <Divider sx={{ my: 1.5 }} />

                  <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
                    Multi-Platform Identities
                  </Typography>
                  {timelineData.customer?.identities?.map((id: any, idx: number) => (
                    <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      {id.platform === 'whatsapp' ? <Smartphone size={16} color="#25D366" /> : <Instagram size={16} color="#E1306C" />}
                      <Box>
                        <Typography variant="caption" fontWeight="bold" sx={{ display: 'block' }}>
                          {id.platform.toUpperCase()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {id.phoneNumber || id.username || id.externalUserId}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Paper>
              </Grid>

              {/* Right Column: Interaction Timeline */}
              <Grid item xs={12} md={8}>
                <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Clock size={18} color="#6366f1" /> Unified Activity Timeline
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {timelineData.timeline?.map((evt: any, idx: number) => {
                    const isMessage = evt.type === 'message';
                    return (
                      <Paper key={idx} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {isMessage ? (
                              <MessageSquare size={16} color="#6366f1" />
                            ) : (
                              <ShoppingBag size={16} color="#25D366" />
                            )}
                            <Typography variant="subtitle2" fontWeight="bold">
                              {isMessage ? `Message (${evt.platform.toUpperCase()})` : `Order ${evt.orderNumber}`}
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(evt.timestamp).toLocaleString()}
                          </Typography>
                        </Box>

                        {isMessage ? (
                          <Typography variant="body2" color="text.secondary">
                            {evt.senderType === 'customer' ? 'Customer: ' : 'Bot/Agent: '} {evt.text}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Order Status: {evt.status.toUpperCase()} | Total: ${evt.total}
                          </Typography>
                        )}
                      </Paper>
                    );
                  })}
                </Box>
              </Grid>
            </Grid>
          ) : null}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
