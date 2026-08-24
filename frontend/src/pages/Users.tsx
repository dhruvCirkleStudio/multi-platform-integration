import { useEffect, useState } from 'react';
import api from '../api/axios';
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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { Plus } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [openModal, setOpenModal] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('AGENT');

  const fetchUsers = async () => {
    try {
      const res: any = await api.get('/auth/users');
      if (res.success) {
        setUsers(res.data.users || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async () => {
    try {
      const res: any = await api.post('/auth/users', { name, email, password, role });
      if (res.success) {
        setOpenModal(false);
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Box maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="#0f172a">
            Team User Access Management (RBAC)
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage Administrator, Support Agent, and Read-only Viewer user roles
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => setOpenModal(true)}
          sx={{ bgcolor: '#0f172a', fontWeight: 'bold' }}
        >
          Add Team Member
        </Button>
      </Box>

      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Role</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Created At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u._id} hover>
                  <TableCell sx={{ fontWeight: 'bold' }}>{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip
                      label={u.role}
                      color={u.role === 'ADMIN' ? 'primary' : u.role === 'AGENT' ? 'success' : 'default'}
                      size="small"
                      sx={{ fontWeight: 'bold' }}
                    />
                  </TableCell>
                  <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Create User Dialog */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Add Team Member</DialogTitle>
        <DialogContent dividers>
          <TextField fullWidth label="Full Name" value={name} onChange={(e) => setName(e.target.value)} margin="normal" />
          <TextField fullWidth label="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} margin="normal" />
          <TextField fullWidth label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} margin="normal" />
          <FormControl fullWidth margin="normal">
            <InputLabel>Role</InputLabel>
            <Select value={role} label="Role" onChange={(e) => setRole(e.target.value)}>
              <MenuItem value="ADMIN">ADMIN (Full Access)</MenuItem>
              <MenuItem value="AGENT">AGENT (Inbox & Conversations)</MenuItem>
              <MenuItem value="VIEWER">VIEWER (Read-Only)</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateUser} sx={{ bgcolor: '#0f172a', fontWeight: 'bold' }}>
            Add User
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
