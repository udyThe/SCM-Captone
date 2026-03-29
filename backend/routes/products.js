const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

// All product routes require authentication
router.post('/', auth, createProduct);
router.get('/', auth, getAllProducts);
router.get('/:id', auth, getProduct);
router.put('/:id', auth, updateProduct);
router.delete('/:id', auth, deleteProduct);

module.exports = router;
