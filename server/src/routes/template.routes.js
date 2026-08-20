const express = require('express');
const TemplateController = require('../controllers/template.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', TemplateController.getTemplates);
router.get('/:id', TemplateController.getTemplateById);
router.post('/', TemplateController.createTemplate);
router.put('/:id', TemplateController.updateTemplate);
router.delete('/:id', TemplateController.deleteTemplate);

module.exports = router;
