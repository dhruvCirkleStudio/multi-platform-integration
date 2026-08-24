const Product = require('../../models/product.model');

class ProductService {
  static async getProducts(businessId, query = {}) {
    const { category, search, status } = query;
    let filter = { businessId };

    if (category) {
      filter.category = category;
    }
    if (status) {
      filter.status = status;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    return await Product.find(filter).sort({ createdAt: -1 });
  }

  static async getProductById(productId, businessId) {
    return await Product.findOne({ _id: productId, businessId });
  }

  static async createProduct(businessId, productData) {
    return await Product.create({
      businessId,
      ...productData
    });
  }

  static async updateProduct(productId, businessId, updateData) {
    return await Product.findOneAndUpdate({ _id: productId, businessId }, updateData, {
      new: true
    });
  }

  static async deleteProduct(productId, businessId) {
    return await Product.findOneAndDelete({ _id: productId, businessId });
  }
}

module.exports = ProductService;
