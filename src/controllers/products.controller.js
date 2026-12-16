import {
    getProductsModel,
    getProductByIdModel,
    createProductModel,
    deleteProductModel,
    updateProductModel,
} from '../models/Product.js';
import { AppError } from '../utils/AppError.js';

export const getProducts = async (req, res) => {
    const { products, nextCursor } = await getProductsModel(req.pagination);
    const message =
        products.length === 0
            ? 'No hay productos para mostrar'
            : 'Acá está la lista de productos disponibles';

    res.status(200).json({ message, products, nextCursor });
};

export const getProductById = async (req, res) => {
    const product = await getProductByIdModel(req.params.id);

    if (!product) {
        throw new AppError(404);
    }

    res.status(200).json({ message: 'Información del producto solicitado', product });
};

export const createProduct = async (req, res) => {
    const product = await createProductModel(req.body);

    res.status(201).json({ message: 'Producto creado con éxito', product });
};

export const deleteProduct = async (req, res) => {
    const product = await deleteProductModel(req.params.id);

    if (!product) {
        throw new AppError(404);
    }

    res.status(200).json({ message: 'Producto eliminado con éxito', product });
};

export const updateProduct = async (req, res) => {
    const product = await updateProductModel(req.params.id, req.body);

    if (!product) {
        throw new AppError(404);
    }

    res.status(200).json({ message: 'Producto modificado con éxito', product });
};
