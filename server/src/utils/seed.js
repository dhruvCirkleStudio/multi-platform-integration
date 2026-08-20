const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const Business = require('../models/business.model');
const User = require('../models/user.model');
const ChannelAccount = require('../models/channelAccount.model');
const Customer = require('../models/customer.model');
const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');
const Product = require('../models/product.model');
const Order = require('../models/order.model');
const Automation = require('../models/automation.model');
const Template = require('../models/template.model');
const AdapterFactory = require('../adapters/adapter.factory');

const seedData = async () => {
  try {
    await connectDB();
    console.log('Clearing old collections and dropping old indexes...');

    const collections = Object.keys(mongoose.connection.collections);
    for (const collectionName of collections) {
      try {
        await mongoose.connection.collections[collectionName].dropIndexes();
      } catch (e) {
        // Ignore if collection doesn't exist
      }
    }

    await Promise.all([
      Business.deleteMany({}),
      User.deleteMany({}),
      ChannelAccount.deleteMany({}),
      Customer.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Automation.deleteMany({}),
      Template.deleteMany({})
    ]);

    console.log('Seeding Business and Users...');
    const businessId = 'default_business';

    await Business.create({
      businessId,
      name: 'ABC Multi-Channel Store',
      email: 'owner@abcstore.com',
      plan: 'PRO'
    });

    const user1 = await User.create({
      businessId,
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin@123456',
      role: 'ADMIN',
      active: true
    });

    const user2 = await User.create({
      businessId,
      name: 'Dhruv Agent',
      email: 'admin@abcstore.com',
      password: 'password123',
      role: 'ADMIN',
      active: true
    });

    console.log('Seeding Channel Accounts (WhatsApp & Instagram)...');
    const whatsappAccount = await ChannelAccount.create({
      businessId,
      platform: 'whatsapp',
      accountId: '1092837465',
      accountName: 'ABC Store WhatsApp',
      phoneNumber: '+1 (555) 019-2834',
      status: 'connected',
      capabilities: AdapterFactory.getCapabilities('whatsapp'),
      metadata: { wabaId: 'waba_991823' }
    });

    const instagramAccount = await ChannelAccount.create({
      businessId,
      platform: 'instagram',
      accountId: '178414000912',
      accountName: '@abcstore Instagram',
      username: 'abcstore',
      status: 'connected',
      capabilities: AdapterFactory.getCapabilities('instagram'),
      metadata: { igUserId: 'ig_user_12345' }
    });

    console.log('Seeding E-Commerce Catalog & Orders...');
    const product1 = await Product.create({
      businessId,
      sku: 'SKU-HEADSET-01',
      name: 'Wireless Noise-Canceling Headphones',
      description: 'Premium Bluetooth over-ear headphones with 30-hour battery life.',
      price: 199.99,
      currency: 'USD',
      stock: 45,
      category: 'Electronics',
      status: 'active'
    });

    const product2 = await Product.create({
      businessId,
      sku: 'SKU-WATCH-02',
      name: 'Smart Fitness Watch Pro',
      description: 'Waterproof smartwatch with heart rate & GPS tracking.',
      price: 149.5,
      currency: 'USD',
      stock: 30,
      category: 'Wearables',
      status: 'active'
    });

    console.log('Seeding Customers with Multi-Platform Identities...');
    const customerJohn = await Customer.create({
      businessId,
      name: 'John Doe',
      phone: '+15550199',
      email: 'john@example.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      tags: ['VIP', 'Repeat Customer'],
      identities: [
        {
          platform: 'whatsapp',
          externalUserId: '+15550199',
          displayName: 'John Doe (WhatsApp)',
          phoneNumber: '+15550199'
        },
        {
          platform: 'instagram',
          externalUserId: 'ig_john_doe',
          username: 'john_doe',
          displayName: 'John Doe (@john_doe)'
        }
      ]
    });

    const customerSarah = await Customer.create({
      businessId,
      name: 'Sarah Jenkins',
      phone: '+15550188',
      email: 'sarah@example.com',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      tags: ['New Customer'],
      identities: [
        {
          platform: 'instagram',
          externalUserId: 'ig_sarah_j',
          username: 'sarah_j',
          displayName: 'Sarah Jenkins (@sarah_j)'
        }
      ]
    });

    const order1 = await Order.create({
      businessId,
      orderNumber: 'ORD-10025',
      customerId: customerJohn._id,
      items: [{ productId: product1._id, name: product1.name, price: product1.price, quantity: 1 }],
      subtotal: 199.99,
      shipping: 10.0,
      total: 209.99,
      currency: 'USD',
      paymentStatus: 'paid',
      fulfillmentStatus: 'shipped',
      expectedDelivery: new Date('2026-08-22')
    });

    console.log('Seeding Multi-Platform Conversations & Messages...');
    // 1. WhatsApp Conversation with John
    const convWA = await Conversation.create({
      businessId,
      channelAccountId: whatsappAccount._id,
      platform: 'whatsapp',
      customerId: customerJohn._id,
      externalConversationId: 'conv_wa_15550199',
      status: 'open',
      assignedTo: user1._id,
      automationEnabled: true,
      lastMessageText: 'Where is my order ORD-10025?',
      lastMessageAt: new Date(Date.now() - 3600000)
    });

    await Message.create({
      businessId,
      conversationId: convWA._id,
      channelAccountId: whatsappAccount._id,
      platform: 'whatsapp',
      senderType: 'customer',
      customerId: customerJohn._id,
      messageType: 'text',
      text: 'Hi',
      status: 'read'
    });

    await Message.create({
      businessId,
      conversationId: convWA._id,
      channelAccountId: whatsappAccount._id,
      platform: 'whatsapp',
      senderType: 'bot',
      messageType: 'text',
      text: 'Welcome to ABC Store 👋 How can we help you?',
      status: 'sent'
    });

    await Message.create({
      businessId,
      conversationId: convWA._id,
      channelAccountId: whatsappAccount._id,
      platform: 'whatsapp',
      senderType: 'customer',
      customerId: customerJohn._id,
      messageType: 'text',
      text: 'Where is my order ORD-10025?',
      status: 'read'
    });

    // 2. Instagram Conversation with Sarah
    const convIG = await Conversation.create({
      businessId,
      channelAccountId: instagramAccount._id,
      platform: 'instagram',
      customerId: customerSarah._id,
      externalConversationId: 'conv_ig_sarah_j',
      status: 'open',
      automationEnabled: true,
      lastMessageText: 'Do you have wireless headphones in stock?',
      lastMessageAt: new Date()
    });

    await Message.create({
      businessId,
      conversationId: convIG._id,
      channelAccountId: instagramAccount._id,
      platform: 'instagram',
      senderType: 'customer',
      customerId: customerSarah._id,
      messageType: 'text',
      text: 'Do you have wireless headphones in stock?',
      status: 'received'
    });

    console.log('Seeding Platform-Independent Automations...');
    await Automation.create({
      businessId,
      name: 'Welcome & Main Menu Flow',
      description: 'Triggers welcome menu on "hi" across WhatsApp and Instagram',
      status: 'active',
      channels: ['whatsapp', 'instagram'],
      trigger: { type: 'keyword', value: 'hi' },
      actions: [
        { type: 'send_message', message: 'Welcome to ABC Store 👋 How can we help you today?' },
        {
          type: 'show_quick_replies',
          options: [
            { title: 'My Orders', payload: 'MY_ORDERS' },
            { title: 'Order Status', payload: 'ORDER_STATUS' },
            { title: 'Products Catalog', payload: 'PRODUCTS' },
            { title: 'Contact Support', payload: 'CONTACT_SUPPORT' }
          ]
        }
      ],
      executionCount: 18
    });

    await Automation.create({
      businessId,
      name: 'Order Status Lookup Flow',
      description: 'Asks customer for order number and executes dynamic OrderService lookup',
      status: 'active',
      channels: ['whatsapp', 'instagram'],
      trigger: { type: 'keyword', value: 'order status' },
      actions: [{ type: 'get_order_status' }],
      executionCount: 12
    });

    console.log('Seeding Templates...');
    await Template.create({
      businessId,
      name: 'Order Shipping Update',
      category: 'UTILITY',
      body: 'Hi {{customer.name}}, your order {{order.number}} has shipped via FedEx! Track delivery here: {{order.trackingUrl}}',
      buttons: [{ type: 'QUICK_REPLY', text: 'Track Order' }],
      channelSupport: {
        whatsapp: { supported: true, status: 'APPROVED' },
        instagram: { supported: false, status: 'REJECTED' }
      }
    });

    console.log('✅ Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
