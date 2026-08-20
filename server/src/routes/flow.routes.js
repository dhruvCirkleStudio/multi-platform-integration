const express = require('express');
const router = express.Router();
const {
  getFlows,
  getFlowById,
  createFlow,
  updateFlow,
  deleteFlow,
  activateFlow,
  deactivateFlow,
  validateFlow
} = require('../controllers/flow.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/flows', protect, getFlows);
router.post('/flows', protect, authorize('ADMIN'), createFlow);
router.get('/flows/:id', protect, getFlowById);
router.put('/flows/:id', protect, authorize('ADMIN'), updateFlow);
router.delete('/flows/:id', protect, authorize('ADMIN'), deleteFlow);
router.post('/flows/:id/activate', protect, authorize('ADMIN'), activateFlow);
router.post('/flows/:id/deactivate', protect, authorize('ADMIN'), deactivateFlow);
router.post('/flows/validate', protect, validateFlow);

module.exports = router;
