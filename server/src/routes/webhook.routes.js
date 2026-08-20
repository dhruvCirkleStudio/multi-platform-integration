const express = require('express');
const WebhookController = require('../controllers/webhook.controller');

const router = express.Router();

// WhatsApp Webhook Endpoints
router.get('/whatsapp', WebhookController.verifyWebhook('whatsapp'));
router.post('/whatsapp', WebhookController.handleWebhookEvent('whatsapp'));

// Instagram Webhook Endpoints
router.get('/instagram', WebhookController.verifyWebhook('instagram'));
router.post('/instagram', WebhookController.handleWebhookEvent('instagram'));

// Generic Platform Webhook Endpoints
router.get('/:platform', (req, res) => WebhookController.verifyWebhook(req.params.platform)(req, res));
router.post('/:platform', (req, res) => WebhookController.handleWebhookEvent(req.params.platform)(req, res));

module.exports = router;
