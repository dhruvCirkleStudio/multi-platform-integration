const WebhookController = require('../src/controllers/webhook.controller');
const WhatsAppAdapter = require('../src/adapters/whatsapp.adapter');
const InstagramAdapter = require('../src/adapters/instagram.adapter');

describe('Multi-Platform Webhook Controller & Verification', () => {
  it('should verify WhatsApp webhook challenge query parameter correctly', () => {
    const req = {
      query: {
        'hub.mode': 'subscribe',
        'hub.verify_token': 'my_secret_webhook_token',
        'hub.challenge': 'CHALLENGE_XYZ_123'
      }
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
      sendStatus: jest.fn()
    };

    const verifier = WebhookController.verifyWebhook('whatsapp');
    verifier(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.send).toHaveBeenCalledWith('CHALLENGE_XYZ_123');
  });

  it('should verify Instagram webhook challenge query parameter correctly', () => {
    const req = {
      query: {
        'hub.mode': 'subscribe',
        'hub.verify_token': 'my_secret_webhook_token',
        'hub.challenge': 'CHALLENGE_INSTAGRAM_789'
      }
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
      sendStatus: jest.fn()
    };

    const verifier = WebhookController.verifyWebhook('instagram');
    verifier(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.send).toHaveBeenCalledWith('CHALLENGE_INSTAGRAM_789');
  });

  it('should reject invalid verification tokens', () => {
    const req = {
      query: {
        'hub.mode': 'subscribe',
        'hub.verify_token': 'invalid_token',
        'hub.challenge': 'CHALLENGE_XYZ_123'
      }
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
      sendStatus: jest.fn()
    };

    const verifier = WebhookController.verifyWebhook('whatsapp');
    verifier(req, res);

    expect(res.sendStatus).toHaveBeenCalledWith(403);
  });
});
