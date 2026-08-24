const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config/env');
const logger = require('./utils/logger');
const { initSocket } = require('./sockets/socket.server');

const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// Connect Database & Start Server
connectDB().then(() => {
  server.listen(config.port, () => {
    logger.info(`Server running in ${config.env} mode on port ${config.port}`);
    logger.info(`API Documentation available at http://localhost:${config.port}/api/docs`);
  });
});

process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`, { stack: err.stack });
});
