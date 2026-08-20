const Customer = require('../../models/customer.model');
const Conversation = require('../../models/conversation.model');
const Message = require('../../models/message.model');
const Order = require('../../models/order.model');

class CustomerService {
  /**
   * Find existing customer by platform identity or create a new one
   */
  static async findOrCreateByIdentity(businessId, platform, identityData) {
    const { externalUserId, username, displayName, phoneNumber, profilePic } = identityData;

    let customer = await Customer.findOne({
      businessId,
      'identities.platform': platform,
      'identities.externalUserId': externalUserId
    });

    if (customer) {
      // Update identity profile info if changed
      let identity = customer.identities.find(
        (id) => id.platform === platform && id.externalUserId === externalUserId
      );
      if (identity) {
        if (displayName) identity.displayName = displayName;
        if (username) identity.username = username;
        if (profilePic) identity.profilePic = profilePic;
      }
      await customer.save();
      return customer;
    }

    // Try finding by phone or email if provided
    if (phoneNumber) {
      customer = await Customer.findOne({ businessId, phone: phoneNumber });
    }

    if (customer) {
      // Append identity to existing customer
      customer.identities.push({
        platform,
        externalUserId,
        username,
        displayName: displayName || username || externalUserId,
        phoneNumber,
        profilePic
      });
      await customer.save();
      return customer;
    }

    // Create new customer
    const newCustomer = await Customer.create({
      businessId,
      name: displayName || username || `Customer ${externalUserId.substring(0, 6)}`,
      phone: phoneNumber || '',
      avatar: profilePic || '',
      tags: ['New Customer'],
      identities: [
        {
          platform,
          externalUserId,
          username,
          displayName: displayName || username || externalUserId,
          phoneNumber,
          profilePic
        }
      ]
    });

    return newCustomer;
  }

  static async getCustomers(businessId, query = {}) {
    const { search, platform, tag } = query;
    let filter = { businessId };

    if (platform) {
      filter['identities.platform'] = platform;
    }
    if (tag) {
      filter.tags = tag;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'identities.displayName': { $regex: search, $options: 'i' } },
        { 'identities.username': { $regex: search, $options: 'i' } }
      ];
    }

    return await Customer.find(filter).sort({ updatedAt: -1 });
  }

  static async getCustomerById(customerId, businessId) {
    return await Customer.findOne({ _id: customerId, businessId });
  }

  /**
   * Get unified timeline across all platforms and orders
   */
  static async getCustomerTimeline(customerId, businessId) {
    const customer = await Customer.findOne({ _id: customerId, businessId });
    if (!customer) return null;

    const conversations = await Conversation.find({ customerId, businessId })
      .populate('channelAccountId', 'accountName platform')
      .lean();

    const conversationIds = conversations.map((c) => c._id);
    const messages = await Message.find({ conversationId: { $in: conversationIds } })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const orders = await Order.find({ customerId, businessId })
      .sort({ createdAt: -1 })
      .lean();

    // Map into chronological timeline events
    const timelineEvents = [
      ...messages.map((m) => ({
        type: 'message',
        id: m._id,
        platform: m.platform,
        senderType: m.senderType,
        text: m.text,
        media: m.media,
        timestamp: m.createdAt
      })),
      ...orders.map((o) => ({
        type: 'order',
        id: o._id,
        orderNumber: o.orderNumber,
        total: o.total,
        status: o.fulfillmentStatus,
        timestamp: o.createdAt
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return {
      customer,
      conversations,
      orders,
      timeline: timelineEvents
    };
  }
}

module.exports = CustomerService;
