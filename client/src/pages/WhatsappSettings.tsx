import { useEffect, useState } from 'react';
import api from '../api/axios';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  Radio,
  RadioGroup,
  FormControl,
  FormLabel
} from '@mui/material';
import { Zap, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function WhatsappSettings() {
  const [settings, setSettings] = useState<any>({
    wabaId: '',
    phoneNumberId: '',
    businessPhoneNumber: '',
    verifyToken: 'my_whatsapp_webhook_verify_token_secure',
    accessToken: '',
    providerMode: 'MOCK',
    botEnabled: true,
    features: {
      autoOrderNotifications: true,
      humanHandoffEnabled: true,
      productFlowEnabled: true,
      orderFlowEnabled: true
    }
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/whatsapp/settings');
      if (res.success && res.data?.settings) {
        setSettings((prev: any) => ({
          ...prev,
          ...res.data.settings,
          accessToken: '' // Never populate plain token from backend
        }));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load WhatsApp settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res: any = await api.put('/whatsapp/settings', settings);
      if (res.success) {
        setSuccessMsg('WhatsApp Settings updated successfully!');
        setSettings((prev: any) => ({
          ...prev,
          hasAccessToken: res.data.settings.hasAccessToken
        }));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res: any = await api.post('/whatsapp/test');
      if (res.success) {
        setTestResult({ success: true, data: res.data });
      }
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box maxWidth="lg">
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="#0f172a">
          WhatsApp Business Connection Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configure Meta WhatsApp Cloud API credentials and Provider Execution Mode
        </Typography>
      </Box>

      {successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>}
      {errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}

      <Paper sx={{ p: 3, mb: 4, borderRadius: 3, bgcolor: '#0f172a', color: '#fff' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                bgcolor: '#25D366',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem'
              }}
            >
              💬
            </Box>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                WhatsApp Cloud API Provider Status
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Current Mode: <strong>{settings.providerMode}</strong> | Bot Engine: {settings.botEnabled ? 'Enabled' : 'Disabled'}
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            color="success"
            onClick={handleTestConnection}
            disabled={testing}
            startIcon={testing ? <CircularProgress size={16} color="inherit" /> : <Zap size={16} />}
            sx={{ fontWeight: 'bold' }}
          >
            {testing ? 'Testing...' : 'Test Connection'}
          </Button>
        </Box>

        {testResult && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            {testResult.success ? (
              <Alert severity="success" icon={<CheckCircle2 size={20} />}>
                Connection verified! Phone: {testResult.data?.data?.display_phone_number || 'OK'} ({testResult.data?.data?.verified_name || 'Verified'})
              </Alert>
            ) : (
              <Alert severity="error" icon={<AlertCircle size={20} />}>
                Test Failed: {testResult.error}
              </Alert>
            )}
          </Box>
        )}
      </Paper>

      <Box component="form" onSubmit={handleSave}>
        <Grid container spacing={3}>
          {/* Provider Selection */}
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" color="#0f172a" gutterBottom>
                  Provider Operating Mode
                </Typography>
                <FormControl component="fieldset">
                  <FormLabel component="legend">Choose Execution Provider:</FormLabel>
                  <RadioGroup
                    row
                    value={settings.providerMode}
                    onChange={(e) => setSettings({ ...settings, providerMode: e.target.value })}
                    sx={{ mt: 1 }}
                  >
                    <FormControlLabel
                      value="MOCK"
                      control={<Radio />}
                      label={
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            MOCK Provider (Local Offline Simulation)
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Simulates Meta Webhooks & Messages locally without sending live Meta API calls
                          </Typography>
                        </Box>
                      }
                      sx={{ mr: 4 }}
                    />
                    <FormControlLabel
                      value="META"
                      control={<Radio />}
                      label={
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            META Cloud API (Official Production)
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Sends actual WhatsApp messages via Meta Graph API endpoints
                          </Typography>
                        </Box>
                      }
                    />
                  </RadioGroup>
                </FormControl>
              </CardContent>
            </Card>
          </Grid>

          {/* Credentials Form */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" color="#0f172a" gutterBottom>
                  Meta API Credentials
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <TextField
                  fullWidth
                  label="WhatsApp Business Account ID (WABA ID)"
                  value={settings.wabaId}
                  onChange={(e) => setSettings({ ...settings, wabaId: e.target.value })}
                  margin="normal"
                />

                <TextField
                  fullWidth
                  label="Phone Number ID"
                  value={settings.phoneNumberId}
                  onChange={(e) => setSettings({ ...settings, phoneNumberId: e.target.value })}
                  margin="normal"
                />

                <TextField
                  fullWidth
                  label="Display Business Phone Number"
                  value={settings.businessPhoneNumber}
                  onChange={(e) => setSettings({ ...settings, businessPhoneNumber: e.target.value })}
                  margin="normal"
                  placeholder="+1 555 019 2831"
                />

                <TextField
                  fullWidth
                  label="Meta Access Token (Encrypted on Server)"
                  type="password"
                  value={settings.accessToken}
                  onChange={(e) => setSettings({ ...settings, accessToken: e.target.value })}
                  margin="normal"
                  helperText={
                    settings.hasAccessToken
                      ? '✓ Secret Access Token is configured and securely encrypted on server.'
                      : 'Enter Meta System User Permanent Access Token.'
                  }
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Webhook & Engine Toggles */}
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" color="#0f172a" gutterBottom>
                  Webhook & Automation Controls
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <TextField
                  fullWidth
                  label="Webhook Verification Token (hub.verify_token)"
                  value={settings.verifyToken}
                  onChange={(e) => setSettings({ ...settings, verifyToken: e.target.value })}
                  margin="normal"
                  helperText="Configure this exact verify token in your Meta App Dashboard Webhook settings."
                />

                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    Feature Flags:
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.botEnabled}
                        onChange={(e) => setSettings({ ...settings, botEnabled: e.target.checked })}
                      />
                    }
                    label="Enable Automated Bot Conversation Engine"
                  />

                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.features?.autoOrderNotifications}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            features: { ...settings.features, autoOrderNotifications: e.target.checked }
                          })
                        }
                      />
                    }
                    label="Automatic Order Status WhatsApp Notifications"
                  />

                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.features?.humanHandoffEnabled}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            features: { ...settings.features, humanHandoffEnabled: e.target.checked }
                          })
                        }
                      />
                    }
                    label="Allow Bot-to-Human Support Handoff"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={saving}
                sx={{ bgcolor: '#0f172a', px: 4, py: 1.2, fontWeight: 'bold' }}
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
