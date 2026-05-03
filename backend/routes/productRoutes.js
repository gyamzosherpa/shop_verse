const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct,
  deleteProduct, getRelatedProducts,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/',                  getProducts);
router.get('/:idOrSlug',         getProduct);
router.get('/:id/related',       getRelatedProducts);
router.post('/',    protect, adminOnly, createProduct);
router.put('/:id',  protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
