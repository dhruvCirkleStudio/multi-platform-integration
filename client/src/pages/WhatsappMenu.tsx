import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Paper,
  Divider,
  Chip,
  IconButton,
  Alert
} from '@mui/material';
import { Plus, Trash2, Save } from 'lucide-react';

export default function WhatsappMenu() {
  const [welcomeHeader, setWelcomeHeader] = useState('👋 Welcome!');
  const [welcomeBody, setWelcomeBody] = useState(
    'Welcome to ABC Store 👋\n\nHow can we assist you today? Please choose an option below:'
  );
  const [options, setOptions] = useState([
    { id: 'MY_ORDERS', title: 'My Orders', action: 'GET_CUSTOMER_ORDERS', active: true },
    { id: 'TRACK_ORDER', title: 'Track Order', action: 'REQUEST_ORDER_ID', active: true },
    { id: 'PRODUCTS', title: 'Products', action: 'GET_PRODUCTS', active: true },
    { id: 'SUPPORT', title: 'Contact Support', action: 'HANDOFF_TO_AGENT', active: true }
  ]);

  const [success, setSuccess] = useState(false);

  const handleAddOption = () => {
    const newId = `OPT_${Date.now()}`;
    setOptions([...options, { id: newId, title: 'New Option', action: 'GET_PRODUCTS', active: true }]);
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <Box maxWidth="lg">
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="#0f172a">
          WhatsApp Main Menu Configurator
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Customize welcome message and interactive quick-reply button / list options sent to customers
        </Typography>
      </Box>

      {success && <Alert severity="success" sx={{ mb: 3 }}>Main Menu configuration saved successfully!</Alert>}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        {/* Editor Form */}
        <Box sx={{ flex: 1 }}>
          <Card sx={{ borderRadius: 3, mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" color="#0f172a" gutterBottom>
                Welcome Header & Message
              </Typography>
              <TextField
                fullWidth
                label="Header Text"
                value={welcomeHeader}
                onChange={(e) => setWelcomeHeader(e.target.value)}
                margin="normal"
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Message Body Text"
                value={welcomeBody}
                onChange={(e) => setWelcomeBody(e.target.value)}
                margin="normal"
              />
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold" color="#0f172a">
                  Interactive Menu Buttons
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<Plus size={16} />}
                  onClick={handleAddOption}
                >
                  Add Option
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {options.map((opt, idx) => (
                <Paper key={opt.id} sx={{ p: 2, mb: 2, borderRadius: 2, border: '1px solid #e2e8f0' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip label={`#${idx + 1}`} size="small" />
                    <TextField
                      size="small"
                      label="Button Title"
                      value={opt.title}
                      onChange={(e) => {
                        const updated = [...options];
                        updated[idx].title = e.target.value;
                        setOptions(updated);
                      }}
                      sx={{ flex: 1 }}
                    />
                    <IconButton color="error" onClick={() => handleRemoveOption(idx)}>
                      <Trash2 size={18} />
                    </IconButton>
                  </Box>
                </Paper>
              ))}

              <Button
                variant="contained"
                size="large"
                startIcon={<Save size={18} />}
                onClick={handleSave}
                sx={{ mt: 2, bgcolor: '#0f172a', fontWeight: 'bold' }}
              >
                Save Menu Config
              </Button>
            </CardContent>
          </Card>
        </Box>

        {/* Live WhatsApp Message Preview */}
        <Box sx={{ width: { xs: '100%', md: 360 } }}>
          <Typography variant="h6" fontWeight="bold" color="#0f172a" gutterBottom>
            Live WhatsApp Device Preview
          </Typography>
          <Paper
            sx={{
              p: 2,
              borderRadius: 4,
              bgcolor: '#efeae2',
              minHeight: 400,
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
              border: '8px solid #334155'
            }}
          >
            {/* Outbound WhatsApp Message Card */}
            <Paper sx={{ p: 1.5, borderRadius: '8px 8px 8px 0', bgcolor: '#ffffff', mb: 1, maxWidth: '90%' }}>
              <Typography variant="subtitle2" fontWeight="bold" color="#25D366">
                {welcomeHeader}
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line', my: 1, fontSize: '0.85rem' }}>
                {welcomeBody}
              </Typography>
            </Paper>

            {/* Quick Reply Buttons */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8, maxWidth: '90%' }}>
              {options.map((opt) => (
                <Paper
                  key={opt.id}
                  sx={{
                    py: 1,
                    px: 2,
                    textAlign: 'center',
                    bgcolor: '#ffffff',
                    color: '#00a884',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    borderRadius: '8px',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    cursor: 'pointer'
                  }}
                >
                  {opt.title}
                </Paper>
              ))}
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
