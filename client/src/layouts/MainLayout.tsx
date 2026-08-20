import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import { logout } from '../store/authSlice';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Tooltip
} from '@mui/material';
import {
  LayoutDashboard,
  MessageSquare,
  GitFork,
  FileCode,
  Package,
  ShoppingCart,
  Users,
  Radio,
  BarChart3,
  UserCheck,
  ShieldAlert,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const DRAWER_WIDTH = 260;

const navItems = [
  { text: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} />, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { text: 'Unified Inbox', path: '/conversations', icon: <MessageSquare size={20} />, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { text: 'Customers', path: '/customers', icon: <Users size={20} />, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { text: 'Orders', path: '/orders', icon: <ShoppingCart size={20} />, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { text: 'Products Catalog', path: '/products', icon: <Package size={20} />, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { text: 'Automations', path: '/automations', icon: <GitFork size={20} />, roles: ['ADMIN'] },
  { text: 'Templates', path: '/templates', icon: <FileCode size={20} />, roles: ['ADMIN'] },
  { text: 'Channels / Integrations', path: '/channels', icon: <Radio size={20} />, roles: ['ADMIN'] },
  { text: 'Analytics', path: '/analytics', icon: <BarChart3 size={20} />, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { text: 'Team Users', path: '/settings/users', icon: <UserCheck size={20} />, roles: ['ADMIN'] },
  { text: 'Audit Logs', path: '/settings/audit-logs', icon: <ShieldAlert size={20} />, roles: ['ADMIN'] }
];

export default function MainLayout() {
  const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const filteredNav = navItems.filter((item) => !user || item.roles.includes(user.role));

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: '#0f172a',
          color: '#ffffff',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)'
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton color="inherit" onClick={() => setOpen(!open)} edge="start">
              {open ? <ChevronLeft /> : <ChevronRight />}
            </IconButton>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: '#6366f1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  color: '#fff'
                }}
              >
                🌐
              </Box>
              <Typography variant="h6" fontWeight="bold" sx={{ letterSpacing: '-0.5px' }}>
                Multi-Platform Customer SaaS
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Tooltip title="WhatsApp Cloud API Connected">
              <Chip
                label="WhatsApp"
                size="small"
                sx={{
                  bgcolor: 'rgba(37, 211, 102, 0.15)',
                  color: '#25D366',
                  fontWeight: 600,
                  fontSize: '0.75rem'
                }}
              />
            </Tooltip>

            <Tooltip title="Instagram Messaging Connected">
              <Chip
                label="Instagram"
                size="small"
                sx={{
                  bgcolor: 'rgba(225, 48, 108, 0.15)',
                  color: '#E1306C',
                  fontWeight: 600,
                  fontSize: '0.75rem'
                }}
              />
            </Tooltip>

            {user && (
              <Chip
                label={user.role}
                size="small"
                color={user.role === 'ADMIN' ? 'primary' : 'default'}
                sx={{ fontWeight: 'bold' }}
              />
            )}

            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
              <Avatar sx={{ bgcolor: '#6366f1', width: 36, height: 36, fontSize: '0.9rem' }}>
                {user?.name?.[0] || 'U'}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <MenuItem disabled sx={{ opacity: 1 }}>
                <Box>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {user?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user?.email}
                  </Typography>
                </Box>
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main', gap: 1 }}>
                <LogOut size={16} /> Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        open={open}
        sx={{
          width: open ? DRAWER_WIDTH : 70,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: open ? DRAWER_WIDTH : 70,
            boxSizing: 'border-box',
            bgcolor: '#1e293b',
            color: '#94a3b8',
            transition: 'width 0.2s ease-in-out',
            overflowX: 'hidden'
          }
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', py: 2 }}>
          <List>
            {filteredNav.map((item) => {
              const isSelected = location.pathname === item.path;
              return (
                <ListItem key={item.text} disablePadding sx={{ display: 'block', px: 1, my: 0.3 }}>
                  <ListItemButton
                    onClick={() => navigate(item.path)}
                    selected={isSelected}
                    sx={{
                      minHeight: 48,
                      justifyContent: open ? 'initial' : 'center',
                      px: 2.5,
                      borderRadius: '8px',
                      color: isSelected ? '#ffffff' : '#94a3b8',
                      bgcolor: isSelected ? 'rgba(99, 102, 241, 0.2) !important' : 'transparent',
                      borderLeft: isSelected ? '3px solid #6366f1' : '3px solid transparent',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.05)',
                        color: '#ffffff'
                      }
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: open ? 2 : 'auto',
                        justifyContent: 'center',
                        color: isSelected ? '#6366f1' : 'inherit'
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={item.text}
                        primaryTypographyProps={{
                          fontSize: '0.875rem',
                          fontWeight: isSelected ? 600 : 400
                        }}
                      />
                    )}
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
          width: `calc(100% - ${open ? DRAWER_WIDTH : 70}px)`,
          transition: 'width 0.2s ease-in-out'
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
