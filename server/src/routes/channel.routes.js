const express = require('express');
const ChannelController = require('../controllers/channel.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', ChannelController.getChannels);
router.get('/capabilities/:platform', ChannelController.getCapabilities);
router.get('/:id', ChannelController.getChannelById);
router.post('/connect', ChannelController.connectChannel);
router.delete('/:id', ChannelController.disconnectChannel);

module.exports = router;
