const dotenv = require('dotenv');
const path = require('path');

// Load .env file from root or server
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/whatsapp_commerce',
  jwtSecret: process.env.JWT_SECRET || 'super_secret_jwt_key_change_in_production_12345',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  whatsappProviderMode: process.env.WHATSAPP_PROVIDER_MODE || 'MOCK',
  
  meta: {
    apiVersion: process.env.META_GRAPH_API_VERSION || 'v21.0',
    accessToken: process.env.META_ACCESS_TOKEN || '',
    phoneNumberId: process.env.META_PHONE_NUMBER_ID || '',
    wabaId: process.env.META_WABA_ID || '',
    appId: process.env.META_APP_ID || '',
    appSecret: process.env.META_APP_SECRET || '',
    verifyToken: process.env.META_VERIFY_TOKEN || 'my_whatsapp_webhook_verify_token_secure'
  },
  
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
};

module.exports = config;
