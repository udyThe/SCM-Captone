const Product = require('../models/Product');

// Create product
exports.createProduct = async (req, res) => {
  try {
    const { name, sku, category, manufacturer, description, price, quantity, batch, expiryDate } = req.body;

    const product = await Product.create({
      name,
      sku,
      category,
      manufacturer,
      description,
      price,
      quantity,
      batch,
      expiryDate,
      createdBy: req.userId,
    });

    res.status(201).json({
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating product', error: error.message });
  }
};

// Get all products
exports.getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { sku: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const skip = (page - 1) * limit;
    const products = await Product.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'email firstName lastName');

    const total = await Product.countDocuments(query);

    res.json({
      message: 'Products retrieved successfully',
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      products,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving products', error: error.message });
  }
};

// Get single product
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('createdBy', 'email firstName lastName');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      message: 'Product retrieved successfully',
      product,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving product', error: error.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const { name, sku, category, manufacturer, description, price, quantity, batch, expiryDate } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user is authorized to update
    if (product.createdBy.toString() !== req.userId && req.userRole !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    // Update fields
    if (name) product.name = name;
    if (sku) product.sku = sku;
    if (category) product.category = category;
    if (manufacturer) product.manufacturer = manufacturer;
    if (description) product.description = description;
    if (price) product.price = price;
    if (quantity !== undefined) product.quantity = quantity;
    if (batch) product.batch = batch;
    if (expiryDate) product.expiryDate = expiryDate;

    await product.save();

    res.json({
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating product', error: error.message });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user is authorized to delete
    if (product.createdBy.toString() !== req.userId && req.userRole !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Product deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting product', error: error.message });
  }
};
