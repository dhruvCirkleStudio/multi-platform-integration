const TemplateService = require('../services/template/template.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class TemplateController {
  static async getTemplates(req, res, next) {
    try {
      const templates = await TemplateService.getTemplates(req.businessId);
      return successResponse(res, templates, 'Templates retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getTemplateById(req, res, next) {
    try {
      const template = await TemplateService.getTemplateById(req.params.id, req.businessId);
      if (!template) {
        return errorResponse(res, 'Template not found', 404);
      }
      return successResponse(res, template, 'Template retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async createTemplate(req, res, next) {
    try {
      const template = await TemplateService.createTemplate(req.businessId, req.body);
      return successResponse(res, template, 'Template created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateTemplate(req, res, next) {
    try {
      const template = await TemplateService.updateTemplate(req.params.id, req.businessId, req.body);
      if (!template) {
        return errorResponse(res, 'Template not found', 404);
      }
      return successResponse(res, template, 'Template updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteTemplate(req, res, next) {
    try {
      await TemplateService.deleteTemplate(req.params.id, req.businessId);
      return successResponse(res, null, 'Template deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = TemplateController;
