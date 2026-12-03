const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const productImageController = require('../controllers/productImageController');
const { verifyAdmin } = require('../middleware/auth');

// Public catalog for the storefront.
router.get('/', productController.getProducts);

// Product photo: public read, admin upload and delete.
router.get('/:id/image', productImageController.getImage);
router.put(
  '/:id/image',
  verifyAdmin,
  express.raw({ type: productImageController.UPLOAD_TYPES, limit: productImageController.MAX_IMAGE_BYTES }),
  productImageController.uploadImage
);
router.delete('/:id/image', verifyAdmin, productImageController.deleteImage);

// Stock and product edits require an admin token.
router.patch('/:id/stock', verifyAdmin, productController.updateStock);
router.put('/:id', verifyAdmin, productController.updateProduct);
router.post('/', verifyAdmin, productController.createProduct);

module.exports = router;