import { Router } from 'express';
import {
    getProducts,
    getProductById,
    createProduct,
    deleteProduct,
    updateProduct,
} from '../controllers/products.controller.js';
import { validateProduct } from '../middlewares/validateProduct.js';
import { validatePagination } from '../middlewares/validatePagination.js';
import { validateId } from '../middlewares/validateId.js';
import { authentication, authorize } from '../middlewares/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
const adminOnly = [authentication, authorize(ROLES.ADMIN)];

router.get('/', validatePagination, getProducts);
router.get('/:id', validateId, getProductById);
router.post('/', adminOnly, validateProduct, createProduct);
router.delete('/:id', adminOnly, validateId, deleteProduct);
router.put('/:id', adminOnly, validateId, validateProduct, updateProduct);

export default router;
