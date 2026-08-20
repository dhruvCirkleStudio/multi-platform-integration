const express = require('express');

const authRoutes = require('./auth.routes');
const channelRoutes = require('./channel.routes');
const conversationRoutes = require('./conversation.routes');
const customerRoutes = require('./customer.routes');
const automationRoutes = require('./automation.routes');
const orderRoutes = require('./order.routes');
const productRoutes = require('./product.routes');
const templateRoutes = require('./template.routes');
const analyticsRoutes = require('./analytics.routes');
const webhookRoutes = require('./webhook.routes');

const router = express.Router();

// Mount Routes
router.use('/auth', authRoutes);
router.use('/channels', channelRoutes);
router.use('/conversations', conversationRoutes);
router.use('/customers', customerRoutes);
router.use('/automations', automationRoutes);
router.use('/orders', orderRoutes);
router.use('/products', productRoutes);
router.use('/templates', templateRoutes);
router.use('/analytics', analyticsRoutes);

// Unprotected Webhook Endpoints
router.use('/webhooks', webhookRoutes);

module.exports = router;
