import db from '../config/firebase.js';
import { COLLECTIONS } from '../config/constants.js';

const productsCollection = db.collection(COLLECTIONS.PRODUCTS);

export const getProductsModel = async () => {
    try {
        const snapshot = await productsCollection.get();
        const products = [];
        snapshot.forEach(doc => {
            products.push({ id: doc.id, ...doc.data() });
        });
        return products;
    } catch (e) {
        console.error('Error al obtener los productos: ', e);
        throw e;
    }
};

export const getProductByIdModel = async (id) => {
    try {
        const productRef = productsCollection.doc(id);
        const snapshot = await productRef.get();

        if(!snapshot.exists){
            return null;
        }

        return {
            id: snapshot.id,
            ...snapshot.data(),
        }
    } catch (e) {
        console.error('Error al obtener el producto: ', e);
        throw e;
    }
};

export const createProductModel = async (newProduct) => {
    try {
        const productRef = await productsCollection.add(newProduct);

        return {
            id: productRef.id,
            ...newProduct,
        }
    } catch (e) {
        console.error('Error al crear producto: ', e);
        throw e;
    }
}

export const deleteProductModel = async (id) => {
    try {
        const productRef = productsCollection.doc(id);
        const snapshot = await productRef.get();

        if(!snapshot.exists){
            return null;
        }

        const product = {
            id: snapshot.id,
            ...snapshot.data(),
        }

        await productRef.delete();

        return product;
    } catch (e) {
        console.error('Error al eliminar el producto: ', e);
        throw e;
    }
};

export const updateProductModel = async (id, updateProduct) => {
    try {
        const productRef = productsCollection.doc(id);
        const snapshot = await productRef.get();

        if(!snapshot.exists){
            return null;
        }

        await productRef.update(updateProduct);

        const updated = await productRef.get();
        return {
            id: updated.id,
            ...updated.data(),
        }
    } catch (e) {
        console.error('Error al modificar el producto: ', e);
        throw e;
    }
}