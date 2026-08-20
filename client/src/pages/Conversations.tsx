import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Chip,
  TextField,
  Button,
  Divider,
  Switch,
  FormControlLabel,
  InputAdornment,
  MenuItem,
  CircularProgress,
  Badge
} from '@mui/material';
import {
  Send,
  Search,
  Bot,
  ShoppingBag,
  Smartphone,
  Instagram,
  UserCheck
} from 'lucide-react';
import io from 'socket.io-client';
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
  identities: CustomerIdentity[];
  tags: string[];
}

interface Conversation {
  _id: string;
  platform: 'whatsapp' | 'instagram';
  customerId: Customer;
  channelAccountId: {
    _id: string;
    accountName: string;
    capabilities: any;
  };
  status: 'open' | 'pending' | 'closed';
  automationEnabled: boolean;
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
  lastMessageText: string;
  lastMessageAt: string;
  unreadCount: number;
}

interface Message {
  _id: string;
  conversationId: string;
  platform: 'whatsapp' | 'instagram';
  senderType: 'customer' | 'agent' | 'bot' | 'system';
  messageType: string;
  text: string;
  media?: { url: string; caption?: string };
  createdAt: string;
}

export default function Conversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [customerTimeline, setCustomerTimeline] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);

  const fetchConversations = async () => {
    try {
      const res: any = await api.get('/conversations', {
        params: { platform: channelFilter, status: statusFilter, search: searchQuery }
      });
      if (res.success) {
        setConversations(res.data || []);
        if (res.data?.length > 0 && !selectedConversation) {
          selectThread(res.data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [channelFilter, statusFilter, searchQuery]);

  // Connect Socket.IO for real-time updates
  useEffect(() => {
    socketRef.current = io(window.location.origin);
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!selectedConversation || !socketRef.current) return;

    socketRef.current.on(`conversation:${selectedConversation._id}:message`, (newMsg: Message) => {
      setMessages((prev) => [...prev, newMsg]);
      scrollToBottom();
    });

    return () => {
      socketRef.current.off(`conversation:${selectedConversation._id}:message`);
    };
  }, [selectedConversation]);

  const selectThread = async (conv: Conversation) => {
    setSelectedConversation(conv);
    setMessagesLoading(true);
    try {
      const res: any = await api.get(`/conversations/${conv._id}/messages`);
      if (res.success) {
        setMessages(res.data || []);
        scrollToBottom();
      }

      // Fetch customer order timeline
      if (conv.customerId?._id) {
        const timelineRes: any = await api.get(`/customers/${conv.customerId._id}/timeline`);
        if (timelineRes.success) {
          setCustomerTimeline(timelineRes.data);
        }
      }
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setMessagesLoading(false);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !selectedConversation) return;

    const textToSend = inputText.trim();
    setInputText('');

    try {
      const res: any = await api.post(`/conversations/${selectedConversation._id}/messages`, {
        senderType: 'agent',
        messageType: 'text',
        text: textToSend
      });

      if (res.success && res.data) {
        setMessages((prev) => [...prev, res.data]);
        scrollToBottom();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to send message');
    }
  };

  const handleToggleAutomation = async (enabled: boolean) => {
    if (!selectedConversation) return;
    try {
      const res: any = await api.patch(`/conversations/${selectedConversation._id}/automation`, {
        enabled
      });
      if (res.success) {
        setSelectedConversation({ ...selectedConversation, automationEnabled: enabled });
      }
    } catch (err: any) {
      alert(err.message || 'Failed to toggle automation');
    }
  };

  const handleTransferToHuman = async () => {
    if (!selectedConversation) return;
    try {
      const res: any = await api.post(`/conversations/${selectedConversation._id}/transfer`);
      if (res.success) {
        setSelectedConversation(res.data);
        fetchConversations();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to transfer conversation');
    }
  };

  return (
    <Box sx={{ height: 'calc(100vh - 110px)', display: 'flex', gap: 2 }}>
      {/* LEFT: Conversation Threads List */}
      <Paper sx={{ width: 340, display: 'flex', flexDirection: 'column', borderRadius: 3, border: '1px solid #e2e8f0' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
            Unified Inbox
          </Typography>

          <TextField
            size="small"
            fullWidth
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={16} />
                </InputAdornment>
              )
            }}
            sx={{ mb: 1.5 }}
          />

          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              select
              size="small"
              fullWidth
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
            >
              <MenuItem value="all">All Channels</MenuItem>
              <MenuItem value="whatsapp">WhatsApp</MenuItem>
              <MenuItem value="instagram">Instagram</MenuItem>
            </TextField>

            <TextField
              select
              size="small"
              fullWidth
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
            </TextField>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={30} />
            </Box>
          ) : (
            <List disablePadding>
              {conversations.map((conv) => {
                const isSelected = selectedConversation?._id === conv._id;
                const isWhatsApp = conv.platform === 'whatsapp';
                return (
                  <ListItem key={conv._id} disablePadding>
                    <ListItemButton
                      onClick={() => selectThread(conv)}
                      selected={isSelected}
                      sx={{
                        py: 1.5,
                        px: 2,
                        borderBottom: '1px solid #f1f5f9',
                        bgcolor: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                        borderLeft: isSelected ? '4px solid #6366f1' : '4px solid transparent'
                      }}
                    >
                      <ListItemAvatar>
                        <Badge
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          badgeContent={
                            isWhatsApp ? (
                              <Box sx={{ bgcolor: '#25D366', color: '#fff', borderRadius: '50%', p: 0.3, display: 'flex' }}>
                                <Smartphone size={10} />
                              </Box>
                            ) : (
                              <Box sx={{ bgcolor: '#E1306C', color: '#fff', borderRadius: '50%', p: 0.3, display: 'flex' }}>
                                <Instagram size={10} />
                              </Box>
                            )
                          }
                        >
                          <Avatar src={conv.customerId?.avatar} sx={{ bgcolor: '#6366f1' }}>
                            {conv.customerId?.name?.[0] || 'C'}
                          </Avatar>
                        </Badge>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="subtitle2" fontWeight="bold" noWrap sx={{ maxWidth: 130 }}>
                              {conv.customerId?.name || 'Customer'}
                            </Typography>
                            <Chip
                              label={conv.platform.toUpperCase()}
                              size="small"
                              sx={{
                                height: 18,
                                fontSize: '0.65rem',
                                bgcolor: isWhatsApp ? 'rgba(37, 211, 102, 0.15)' : 'rgba(225, 48, 108, 0.15)',
                                color: isWhatsApp ? '#25D366' : '#E1306C',
                                fontWeight: 'bold'
                              }}
                            />
                          </Box>
                        }
                        secondary={
                          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                            {conv.lastMessageText || 'No messages'}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Box>
      </Paper>

      {/* CENTER: Main Chat Window */}
      <Paper sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', borderRadius: 3, border: '1px solid #e2e8f0' }}>
        {selectedConversation ? (
          <>
            {/* Header */}
            <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar src={selectedConversation.customerId?.avatar} sx={{ bgcolor: '#6366f1' }}>
                  {selectedConversation.customerId?.name?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {selectedConversation.customerId?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Channel: {selectedConversation.platform.toUpperCase()} ({selectedConversation.channelAccountId?.accountName})
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={selectedConversation.automationEnabled}
                      onChange={(e) => handleToggleAutomation(e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="caption" fontWeight="bold">
                      Bot Automation
                    </Typography>
                  }
                />

                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<UserCheck size={16} />}
                  onClick={handleTransferToHuman}
                >
                  Transfer to Human
                </Button>
              </Box>
            </Box>

            {/* Messages Scroll Area */}
            <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', bgcolor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {messagesLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 'auto' }}>
                  <CircularProgress />
                </Box>
              ) : (
                messages.map((msg) => {
                  const isCustomer = msg.senderType === 'customer';
                  const isBot = msg.senderType === 'bot';
                  const isSystem = msg.senderType === 'system';

                  if (isSystem) {
                    return (
                      <Box key={msg._id} sx={{ textAlign: 'center', my: 1 }}>
                        <Chip label={msg.text} size="small" variant="outlined" sx={{ fontSize: '0.75rem' }} />
                      </Box>
                    );
                  }

                  return (
                    <Box
                      key={msg._id}
                      sx={{
                        alignSelf: isCustomer ? 'flex-start' : 'flex-end',
                        maxWidth: '70%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: isCustomer ? 'flex-start' : 'flex-end'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.3 }}>
                        <Typography variant="caption" color="text.secondary">
                          {isCustomer ? selectedConversation.customerId?.name : isBot ? 'Bot Flow' : 'Agent'}
                        </Typography>
                        {isBot && <Bot size={12} color="#6366f1" />}
                      </Box>

                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.5,
                          borderRadius: isCustomer ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
                          bgcolor: isCustomer ? '#ffffff' : '#6366f1',
                          color: isCustomer ? '#0f172a' : '#ffffff',
                          border: isCustomer ? '1px solid #e2e8f0' : 'none'
                        }}
                      >
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {msg.text}
                        </Typography>
                      </Paper>

                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3, fontSize: '0.65rem' }}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Box>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </Box>

            {/* Outbound Message Box */}
            <Box component="form" onSubmit={handleSendMessage} sx={{ p: 2, borderTop: '1px solid #e2e8f0', display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                size="small"
                placeholder={`Type message to ${selectedConversation.customerId?.name}...`}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <Button type="submit" variant="contained" disabled={!inputText.trim()} sx={{ bgcolor: '#6366f1' }}>
                <Send size={18} />
              </Button>
            </Box>
          </>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Typography color="text.secondary">Select a conversation thread to view chat history</Typography>
          </Box>
        )}
      </Paper>

      {/* RIGHT: Customer Profile & Order History Sidebar */}
      {selectedConversation && (
        <Paper sx={{ width: 300, p: 2, borderRadius: 3, border: '1px solid #e2e8f0', overflowY: 'auto' }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Avatar src={selectedConversation.customerId?.avatar} sx={{ width: 64, height: 64, mx: 'auto', mb: 1, bgcolor: '#6366f1' }}>
              {selectedConversation.customerId?.name?.[0]}
            </Avatar>
            <Typography variant="h6" fontWeight="bold">
              {selectedConversation.customerId?.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {selectedConversation.customerId?.email || 'No email registered'}
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Connected Channel Identities */}
          <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
            Connected Identities
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
            {selectedConversation.customerId?.identities?.map((id, idx) => (
              <Paper key={idx} variant="outlined" sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                {id.platform === 'whatsapp' ? <Smartphone size={16} color="#25D366" /> : <Instagram size={16} color="#E1306C" />}
                <Box>
                  <Typography variant="caption" fontWeight="bold" sx={{ display: 'block' }}>
                    {id.platform.toUpperCase()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {id.phoneNumber || id.username || id.externalUserId}
                  </Typography>
                </Box>
              </Paper>
            ))}
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Linked Orders History */}
          <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShoppingBag size={16} color="#6366f1" /> Linked Orders
          </Typography>

          {customerTimeline?.orders?.length > 0 ? (
            customerTimeline.orders.map((ord: any) => (
              <Paper key={ord._id} variant="outlined" sx={{ p: 1.5, mb: 1, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {ord.orderNumber}
                  </Typography>
                  <Chip label={ord.fulfillmentStatus.toUpperCase()} size="small" color="success" sx={{ fontSize: '0.65rem' }} />
                </Box>
                <Typography variant="caption" color="text.secondary">
                  Total: ${ord.total} {ord.currency}
                </Typography>
              </Paper>
            ))
          ) : (
            <Typography variant="caption" color="text.secondary">
              No orders placed yet.
            </Typography>
          )}
        </Paper>
      )}
    </Box>
  );
}
