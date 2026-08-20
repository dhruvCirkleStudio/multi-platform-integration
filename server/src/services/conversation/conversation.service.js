const Conversation = require('../../models/conversation.model');
const Message = require('../../models/message.model');
const ChannelAccount = require('../../models/channelAccount.model');
const Customer = require('../../models/customer.model');
const AdapterFactory = require('../../adapters/adapter.factory');
const { getIO } = require('../../sockets/socket.server');

class ConversationService {
  static async getConversations(businessId, query = {}) {
    const { platform, status, search, assignedTo } = query;
    let filter = { businessId };

    if (platform && platform !== 'all') {
      filter.platform = platform;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (assignedTo) {
      filter.assignedTo = assignedTo === 'unassigned' ? null : assignedTo;
    }

    let conversations = await Conversation.find(filter)
      .populate('customerId', 'name phone email avatar identities tags')
      .populate('channelAccountId', 'accountName platform phoneNumber username capabilities')
      .populate('assignedTo', 'name email role')
      .sort({ lastMessageAt: -1 });

    if (search) {
      const searchLower = search.toLowerCase();
      conversations = conversations.filter(
        (conv) =>
          conv.customerId?.name?.toLowerCase().includes(searchLower) ||
          conv.customerId?.phone?.toLowerCase().includes(searchLower) ||
          conv.lastMessageText?.toLowerCase().includes(searchLower)
      );
    }

    return conversations;
  }

  static async getConversationById(conversationId, businessId) {
    return await Conversation.findOne({ _id: conversationId, businessId })
      .populate('customerId', 'name phone email avatar identities tags metadata')
      .populate('channelAccountId', 'accountName platform phoneNumber username capabilities')
      .populate('assignedTo', 'name email role');
  }

  static async getMessages(conversationId, businessId, limit = 100) {
    return await Message.find({ conversationId, businessId })
      .sort({ createdAt: 1 })
      .limit(limit);
  }

  /**
   * Find existing conversation thread or create new thread
   */
  static async findOrCreateConversation(businessId, channelAccount, customer, externalUserId) {
    let conversation = await Conversation.findOne({
      businessId,
      channelAccountId: channelAccount._id,
      customerId: customer._id
    });

    if (!conversation) {
      conversation = await Conversation.create({
        businessId,
        channelAccountId: channelAccount._id,
        platform: channelAccount.platform,
        customerId: customer._id,
        externalConversationId: `conv_${channelAccount.platform}_${externalUserId}_${Date.now()}`,
        status: 'open',
        automationEnabled: true,
        lastMessageText: '',
        lastMessageAt: new Date()
      });
    }

    return conversation;
  }

  /**
   * Send outbound message from agent/bot via Channel Adapter
   */
  static async sendMessage(businessId, conversationId, messageData) {
    const { senderType, senderId, messageType, text, media, payload, options } = messageData;

    const conversation = await Conversation.findOne({ _id: conversationId, businessId })
      .populate('channelAccountId')
      .populate('customerId');

    if (!conversation) {
      throw new Error('Conversation thread not found');
    }

    const channelAccount = conversation.channelAccountId;
    const customer = conversation.customerId;

    // Resolve channel adapter
    const adapter = AdapterFactory.getAdapter(channelAccount);
    const capabilities = adapter.getCapabilities();

    // Get external recipient ID (WhatsApp phone or Instagram ID)
    const identity = customer.identities.find((i) => i.platform === conversation.platform);
    const recipientId = identity ? identity.externalUserId : customer.phone;

    let adapterResult = null;

    // Send through Channel Adapter with capability validation
    if (messageType === 'text' || !messageType) {
      adapterResult = await adapter.sendText(recipientId, text, options);
    } else if (messageType === 'image') {
      if (!capabilities.imageMessage) throw new Error(`Image messages are not supported on ${conversation.platform}`);
      adapterResult = await adapter.sendImage(recipientId, media?.url || '', text, options);
    } else if (messageType === 'quick_reply') {
      if (!capabilities.quickReplies) throw new Error(`Quick replies are not supported on ${conversation.platform}`);
      adapterResult = await adapter.sendQuickReplies(recipientId, text, options?.quickReplies || [], options);
    } else if (messageType === 'button') {
      if (!capabilities.buttons) throw new Error(`Buttons are not supported on ${conversation.platform}`);
      adapterResult = await adapter.sendButtons(recipientId, text, options?.buttons || [], options);
    } else if (messageType === 'template') {
      if (!capabilities.templates) throw new Error(`Templates are not supported on ${conversation.platform}`);
      adapterResult = await adapter.sendTemplate(recipientId, options?.templateName || '', options?.language || 'en');
    } else {
      adapterResult = await adapter.sendText(recipientId, text, options);
    }

    // Save outbound message in database
    const message = await Message.create({
      businessId,
      conversationId: conversation._id,
      channelAccountId: channelAccount._id,
      platform: conversation.platform,
      externalMessageId: adapterResult?.externalMessageId || `msg_${Date.now()}`,
      senderType: senderType || 'agent',
      senderId: senderId || null,
      senderModelRef: senderType === 'agent' ? 'User' : undefined,
      customerId: customer._id,
      messageType: messageType || 'text',
      text,
      media,
      payload,
      status: 'sent'
    });

    // Update conversation thread info
    conversation.lastMessageText = text || `[${messageType}]`;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    // Broadcast via Socket.IO
    try {
      const io = getIO();
      if (io) {
        io.emit(`conversation:${conversation._id}:message`, message);
        io.emit(`business:${businessId}:new_message`, { conversationId: conversation._id, message });
      }
    } catch (err) {
      // Ignore socket emit errors during unit tests
    }

    return message;
  }

  /**
   * Process incoming customer message
   */
  static async processIncomingMessage(businessId, conversation, channelAccount, normalizedEvent) {
    const { message: incomingMsg, customer: customerData, externalMessageId } = normalizedEvent;

    const message = await Message.create({
      businessId,
      conversationId: conversation._id,
      channelAccountId: channelAccount._id,
      platform: conversation.platform,
      externalMessageId,
      senderType: 'customer',
      senderId: conversation.customerId,
      senderModelRef: 'Customer',
      customerId: conversation.customerId,
      messageType: incomingMsg.type || 'text',
      text: incomingMsg.text || '',
      media: incomingMsg.media || null,
      payload: incomingMsg.payload || null,
      status: 'received'
    });

    conversation.lastMessageText = incomingMsg.text || `[${incomingMsg.type}]`;
    conversation.lastMessageAt = new Date();
    conversation.unreadCount = (conversation.unreadCount || 0) + 1;
    await conversation.save();

    // Broadcast via Socket.IO
    try {
      const io = getIO();
      if (io) {
        io.emit(`conversation:${conversation._id}:message`, message);
        io.emit(`business:${businessId}:new_message`, { conversationId: conversation._id, message });
      }
    } catch (err) {
      // Ignore
    }

    return message;
  }

  /**
   * Transfer conversation to human agent
   */
  static async transferToHuman(conversationId, businessId, agentId = null) {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: conversationId, businessId },
      {
        automationEnabled: false,
        assignedTo: agentId || null,
        status: 'open'
      },
      { new: true }
    ).populate('assignedTo', 'name email');

    // Add system notification message
    await Message.create({
      businessId,
      conversationId,
      channelAccountId: conversation.channelAccountId,
      platform: conversation.platform,
      senderType: 'system',
      messageType: 'system',
      text: 'Conversation transferred to human agent.',
      status: 'sent'
    });

    try {
      const io = getIO();
      if (io) {
        io.emit(`conversation:${conversationId}:updated`, conversation);
      }
    } catch (err) {}

    return conversation;
  }

  static async toggleAutomation(conversationId, businessId, enabled) {
    return await Conversation.findOneAndUpdate(
      { _id: conversationId, businessId },
      { automationEnabled: enabled },
      { new: true }
    );
  }
}

module.exports = ConversationService;
