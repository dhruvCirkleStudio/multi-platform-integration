const winston = require('winston');

const sanitizeLog = winston.format((info) => {
  if (typeof info.message === 'string') {
    // Scrub access tokens or secrets from logs
    info.message = info.message.replace(/(access_token|META_ACCESS_TOKEN|token)=([^\s&]+)/gi, '$1=***SCRUBBED***');
  }
  return info;
});

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    sanitizeLog(),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, ...meta }) => {
          const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
          return `[${timestamp}] [${level}]: ${message}${metaStr}`;
        })
      )
    })
  ]
});

module.exports = logger;
