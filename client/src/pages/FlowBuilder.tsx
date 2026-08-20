import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Card,
  CardContent,
  Alert
} from '@mui/material';
import { GitFork, MessageSquare, List, ShoppingBag, UserCheck, Save, Smartphone, Instagram, Info } from 'lucide-react';

interface FlowNode {
  id: string;
  type: string;
  label: string;
  details: string;
}

export default function FlowBuilder() {
  const [nodes, setNodes] = useState<FlowNode[]>([
    { id: '1', type: 'trigger', label: 'User says "hi"', details: 'Trigger: Keyword' },
    { id: '2', type: 'message', label: 'Welcome to ABC Store 👋', details: 'Action: Send Message' },
    { id: '3', type: 'options', label: 'Options: My Orders | Order Status | Products', details: 'Action: Show Quick Replies' }
  ]);

  const addNode = (type: string, label: string, details: string) => {
    const newNode: FlowNode = {
      id: `${Date.now()}`,
      type,
      label,
      details
    };
    setNodes([...nodes, newNode]);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GitFork color="#6366f1" /> Visual Flow Builder
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Design multi-platform conversation workflows and e-commerce bot pathways
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Chip
            icon={<Smartphone size={14} />}
            label="WhatsApp Supported"
            color="success"
            variant="outlined"
          />
          <Chip
            icon={<Instagram size={14} />}
            label="Instagram Supported"
            color="secondary"
            variant="outlined"
          />
          <Button variant="contained" startIcon={<Save size={18} />} sx={{ bgcolor: '#6366f1' }}>
            Save Flow
          </Button>
        </Box>
      </Box>

      <Alert severity="info" icon={<Info size={18} />} sx={{ mb: 3 }}>
        <b>Platform Capability Validation:</b> Quick replies and buttons will automatically render as interactive list items on WhatsApp and native quick reply pills on Instagram.
      </Alert>

      <Grid container spacing={3}>
        {/* Left Toolbox */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
              Add Flow Nodes
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<MessageSquare size={18} />}
                onClick={() => addNode('message', 'Send Message Node', 'Action: Send Text')}
                sx={{ justifyContent: 'flex-start' }}
              >
                Send Message
              </Button>

              <Button
                variant="outlined"
                fullWidth
                startIcon={<List size={18} />}
                onClick={() => addNode('options', 'Quick Reply Options', 'Action: Interactive Options')}
                sx={{ justifyContent: 'flex-start' }}
              >
                Show Quick Replies
              </Button>

              <Button
                variant="outlined"
                fullWidth
                startIcon={<ShoppingBag size={18} />}
                onClick={() => addNode('order', 'Order Status Lookup', 'Action: OrderService API')}
                sx={{ justifyContent: 'flex-start' }}
              >
                Order Status Lookup
              </Button>

              <Button
                variant="outlined"
                fullWidth
                startIcon={<UserCheck size={18} />}
                onClick={() => addNode('human', 'Transfer to Human Agent', 'Action: Pause Bot')}
                sx={{ justifyContent: 'flex-start' }}
              >
                Transfer to Agent
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Canvas Area */}
        <Grid item xs={12} md={9}>
          <Paper sx={{ p: 4, minHeight: 450, borderRadius: 3, bgcolor: '#f8fafc', border: '1px border #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            {nodes.map((node, index) => (
              <Box key={node.id} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: 400 }}>
                <Card sx={{ width: '100%', borderRadius: 3, border: '1px solid #6366f1', boxShadow: '0 4px 6px -1px rgba(99,102,241,0.1)' }}>
                  <CardContent sx={{ py: 2, px: 2.5, '&:last-child': { pb: 2 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                      <Chip
                        label={`NODE ${index + 1}: ${node.type.toUpperCase()}`}
                        size="small"
                        color={node.type === 'trigger' ? 'primary' : node.type === 'order' ? 'success' : 'default'}
                        sx={{ fontSize: '0.65rem', fontWeight: 'bold' }}
                      />
                    </Box>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {node.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {node.details}
                    </Typography>
                  </CardContent>
                </Card>

                {index < nodes.length - 1 && (
                  <Box sx={{ width: 2, height: 30, bgcolor: '#6366f1', my: 1 }} />
                )}
              </Box>
            ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
