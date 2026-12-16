import db from '../config/firebase.js';
import { COLLECTIONS } from '../config/constants.js';

const productsCollection = db.collection(COLLECTIONS.PRODUCTS);

const toProduct = (snapshot) => ({ ...snapshot.data(), id: snapshot.id });

export const getProductsModel = async () => {
    const snapshot = await productsCollection.get();
    return snapshot.docs.map(toProduct);
};

export const getProductByIdModel = async (id) => {
    const snapshot = await productsCollection.doc(id).get();
    return snapshot.exists ? toProduct(snapshot) : null;
};

export const createProductModel = async (newProduct) => {
    const productRef = await productsCollection.add(newProduct);
    return { ...newProduct, id: productRef.id };
};

export const deleteProductModel = (id) => db.runTransaction(async (transaction) => {
    const productRef = productsCollection.doc(id);
    const snapshot = await transaction.get(productRef);

    if (!snapshot.exists) {
        return null;
    }

    transaction.delete(productRef);
    return toProduct(snapshot);
});

export const updateProductModel = (id, changes) => db.runTransaction(async (transaction) => {
    const productRef = productsCollection.doc(id);
    const snapshot = await transaction.get(productRef);

    if (!snapshot.exists) {
        return null;
    }

    transaction.update(productRef, changes);
    return { ...toProduct(snapshot), ...changes, id };
});
