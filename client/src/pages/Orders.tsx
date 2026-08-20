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
  Chip,
  TextField,
  InputAdornment,
  CircularProgress,
  MenuItem,
  Button
} from '@mui/material';
import { ShoppingCart, Search } from 'lucide-react';
import api from '../api/axios';

interface Order {
  _id: string;
  orderNumber: string;
  customerId: { name: string; phone?: string; email?: string };
  items: { name: string; price: number; quantity: number }[];
  total: number;
  currency: string;
  fulfillmentStatus: string;
  createdAt: string;
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/orders', { params: { search, status: statusFilter === 'all' ? '' : statusFilter } });
      if (res.success) {
        setOrders(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter]);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShoppingCart color="#6366f1" /> E-Commerce Orders
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage orders generated through customer conversations and automated flows
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <TextField
            select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ width: 160 }}
          >
            <MenuItem value="all">All Status</MenuItem>
            <MenuItem value="processing">Processing</MenuItem>
            <MenuItem value="shipped">Shipped</MenuItem>
            <MenuItem value="delivered">Delivered</MenuItem>
          </TextField>

          <TextField
            size="small"
            placeholder="Search order number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} />
                </InputAdornment>
              )
            }}
            sx={{ width: 240 }}
          />
        </Box>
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
                <TableCell sx={{ fontWeight: 'bold' }}>Order Number</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Items</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Total Amount</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((ord) => (
                <TableRow key={ord._id} hover>
                  <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    {ord.orderNumber}
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {ord.customerId?.name || 'Customer'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {ord.customerId?.phone || ord.customerId?.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {ord.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    ${ord.total} {ord.currency}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ord.fulfillmentStatus.toUpperCase()}
                      size="small"
                      color={
                        ord.fulfillmentStatus === 'shipped'
                          ? 'info'
                          : ord.fulfillmentStatus === 'delivered'
                          ? 'success'
                          : 'warning'
                      }
                      sx={{ fontWeight: 'bold' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() =>
                        handleUpdateStatus(
                          ord._id,
                          ord.fulfillmentStatus === 'shipped' ? 'delivered' : 'shipped'
                        )
                      }
                    >
                      {ord.fulfillmentStatus === 'shipped' ? 'Mark Delivered' : 'Mark Shipped'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">No orders found</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
