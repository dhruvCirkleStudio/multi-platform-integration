const AdapterFactory = require('../src/adapters/adapter.factory');
const WhatsAppAdapter = require('../src/adapters/whatsapp.adapter');
const InstagramAdapter = require('../src/adapters/instagram.adapter');

describe('Multi-Platform Channel Adapters & Capability Matrix', () => {
  test('AdapterFactory resolves WhatsAppAdapter and exposes WhatsApp capabilities', () => {
    const channelAccount = { platform: 'whatsapp', accountId: '1092837465' };
    const adapter = AdapterFactory.getAdapter(channelAccount);
    expect(adapter).toBeInstanceOf(WhatsAppAdapter);

    const capabilities = adapter.getCapabilities();
    expect(capabilities.textMessage).toBe(true);
    expect(capabilities.templates).toBe(true);
    expect(capabilities.quickReplies).toBe(true);
  });

  test('AdapterFactory resolves InstagramAdapter and exposes Instagram capabilities', () => {
    const channelAccount = { platform: 'instagram', accountId: '178414000912' };
    const adapter = AdapterFactory.getAdapter(channelAccount);
    expect(adapter).toBeInstanceOf(InstagramAdapter);

    const capabilities = adapter.getCapabilities();
    expect(capabilities.textMessage).toBe(true);
    expect(capabilities.templates).toBe(false); // Instagram does not support WhatsApp templates
    expect(capabilities.persistentMenu).toBe(true);
  });

  test('WhatsAppAdapter normalizes Meta WhatsApp webhook payload correctly', () => {
    const dummyAccount = { _id: 'acc_123', platform: 'whatsapp' };
    const adapter = new WhatsAppAdapter(dummyAccount);

    const webhookPayload = {
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  {
                    id: 'wmid.test12345',
                    from: '+15550199',
                    type: 'text',
                    text: { body: 'Where is my order ORD-10025?' },
                    timestamp: '1692500000'
                  }
                ],
                contacts: [{ profile: { name: 'John Doe' } }]
              }
            }
          ]
        }
      ]
    };

    const normalized = adapter.normalizeWebhookEvent(webhookPayload);
    expect(normalized).not.toBeNull();
    expect(normalized.platform).toBe('whatsapp');
    expect(normalized.externalUserId).toBe('+15550199');
    expect(normalized.message.text).toBe('Where is my order ORD-10025?');
    expect(normalized.customer.displayName).toBe('John Doe');
  });

  test('InstagramAdapter normalizes Meta Instagram webhook payload correctly', () => {
    const dummyAccount = { _id: 'acc_456', platform: 'instagram' };
    const adapter = new InstagramAdapter(dummyAccount);

    const webhookPayload = {
      entry: [
        {
          messaging: [
            {
              sender: { id: 'ig_sarah_j' },
              message: {
                mid: 'igmid.test998877',
                text: 'Do you have wireless headphones in stock?'
              },
              timestamp: 1692500000000
            }
          ]
        }
      ]
    };

    const normalized = adapter.normalizeWebhookEvent(webhookPayload);
    expect(normalized).not.toBeNull();
    expect(normalized.platform).toBe('instagram');
    expect(normalized.externalUserId).toBe('ig_sarah_j');
    expect(normalized.message.text).toBe('Do you have wireless headphones in stock?');
  });
});
