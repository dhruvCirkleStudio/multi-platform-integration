const Template = require('../../models/template.model');

class TemplateService {
  static async getTemplates(businessId) {
    return await Template.find({ businessId }).sort({ createdAt: -1 });
  }

  static async getTemplateById(templateId, businessId) {
    return await Template.findOne({ _id: templateId, businessId });
  }

  static async createTemplate(businessId, templateData) {
    return await Template.create({
      businessId,
      ...templateData
    });
  }

  static async updateTemplate(templateId, businessId, updateData) {
    return await Template.findOneAndUpdate({ _id: templateId, businessId }, updateData, {
      new: true
    });
  }

  static async deleteTemplate(templateId, businessId) {
    return await Template.findOneAndDelete({ _id: templateId, businessId });
  }
}

module.exports = TemplateService;
