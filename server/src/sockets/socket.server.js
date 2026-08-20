const { Server } = require('socket.io');
const logger = require('../utils/logger');
const config = require('../config/env');

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: config.clientUrl || '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('join_business', (businessId = 'default_business') => {
      const room = `business_${businessId}`;
      socket.join(room);
      logger.info(`Socket ${socket.id} joined room: ${room}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

module.exports = {
  initSocket,
  getIO
};
