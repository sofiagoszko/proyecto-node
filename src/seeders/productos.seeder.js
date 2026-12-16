import db from '../config/firebase.js';
import { COLLECTIONS } from '../config/constants.js';

// Los ids son fijos para que correr el seed varias veces no duplique productos:
// cada corrida los devuelve a su estado inicial.
const products = [
    {
        id: 'auriculares-bluetooth',
        title: 'Auriculares Bluetooth',
        description: 'Auriculares inalámbricos con cancelación de ruido',
        price: 29999,
        stock: 15,
    },
    {
        id: 'teclado-mecanico',
        title: 'Teclado Mecánico',
        description: 'Teclado gaming con switches Cherry MX Red',
        price: 54999,
        stock: 8,
    },
    {
        id: 'mouse-inalambrico',
        title: 'Mouse Inalámbrico',
        description: 'Mouse ergonómico con 6 botones programables',
        price: 18500,
        stock: 22,
    },
    {
        id: 'monitor-24',
        title: 'Monitor 24"',
        description: 'Monitor Full HD 144Hz ideal para gaming',
        price: 189999,
        stock: 5,
    },
    {
        id: 'webcam-hd',
        title: 'Webcam HD',
        description: 'Cámara 1080p con micrófono integrado para streaming',
        price: 35000,
        stock: 12,
    },
];

const seedProducts = async () => {
    const productsCollection = db.collection(COLLECTIONS.PRODUCTS);
    const batch = db.batch();

    products.forEach(({ id, ...data }) => batch.set(productsCollection.doc(id), data));

    await batch.commit();
    console.log(`Seed completo: ${products.length} productos`);
};

try {
    await seedProducts();
} catch (e) {
    console.error('Error al cargar los productos:', e.message);
    process.exitCode = 1;
}
