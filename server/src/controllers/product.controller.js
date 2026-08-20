const ProductService = require('../services/product/product.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class ProductController {
  static async getProducts(req, res, next) {
    try {
      const products = await ProductService.getProducts(req.businessId, req.query);
      return successResponse(res, products, 'Products retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getProductById(req, res, next) {
    try {
      const product = await ProductService.getProductById(req.params.id, req.businessId);
      if (!product) {
        return errorResponse(res, 'Product not found', 404);
      }
      return successResponse(res, product, 'Product retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  static async createProduct(req, res, next) {
    try {
      const product = await ProductService.createProduct(req.businessId, req.body);
      return successResponse(res, product, 'Product created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const product = await ProductService.updateProduct(req.params.id, req.businessId, req.body);
      if (!product) {
        return errorResponse(res, 'Product not found', 404);
      }
      return successResponse(res, product, 'Product updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async deleteProduct(req, res, next) {
    try {
      await ProductService.deleteProduct(req.params.id, req.businessId);
      return successResponse(res, null, 'Product deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ProductController;
