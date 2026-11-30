import express from 'express';
import {
  listProducts,
  addProduct,
  removeProduct,
  singleProduct
} from '../controllers/productController.js';
import adminAuth from '../middleware/adminAuth.js';
import uploadProductImages from '../middleware/upload.js';

const productRouter = express.Router();

productRouter.post('/add', adminAuth, uploadProductImages, addProduct);
productRouter.post('/remove', adminAuth, removeProduct);
productRouter.post('/single', singleProduct);
productRouter.get('/list', listProducts);

export default productRouter;
