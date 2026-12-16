import { beforeEach, describe, expect, it } from 'vitest';
import * as productModel from '../../src/models/Product.js';
import * as userModel from '../../src/models/Users.js';
import { readDocuments, resetDb, seedDocument } from '../helpers/fakeFirestore.js';

const data = { title: 'Mouse', description: 'd', price: 1, stock: 1 };

beforeEach(resetDb);

describe('Product model', () => {
    const seed = (total) => Array.from({ length: total }, (_, i) => seedDocument('products', `p${i}`, data));

    it.each([
        ['sin productos', 0, 2, [], null],
        ['última página incompleta', 1, 2, ['p0'], null],
        ['última página exacta', 2, 2, ['p0', 'p1'], null],
        ['quedan más', 3, 2, ['p0', 'p1'], 'p1'],
    ])('pagina: %s', async (_, total, limit, ids, nextCursor) => {
        seed(total);
        const page = await productModel.getProductsModel({ limit });
        expect(page.products.map(({ id }) => id)).toEqual(ids);
        expect(page.nextCursor).toBe(nextCursor);
    });

    it('sigue después del cursor', async () => {
        seed(3);
        const page = await productModel.getProductsModel({ limit: 2, cursor: 'p1' });
        expect(page.products.map(({ id }) => id)).toEqual(['p2']);
    });

    it('el id del documento prevalece sobre un campo id guardado', async () => {
        seedDocument('products', 'real', { ...data, id: 'falso' });
        expect((await productModel.getProductByIdModel('real')).id).toBe('real');
    });

    it('modifica y devuelve el producto actualizado', async () => {
        seedDocument('products', 'p1', data);
        const updated = await productModel.updateProductModel('p1', { ...data, price: 9 });
        expect(updated).toEqual({ ...data, price: 9, id: 'p1' });
        expect(readDocuments('products')).toEqual([updated]);
    });

    it('borra y devuelve el producto borrado', async () => {
        seedDocument('products', 'p1', data);
        expect(await productModel.deleteProductModel('p1')).toEqual({ ...data, id: 'p1' });
        expect(readDocuments('products')).toEqual([]);
    });

    it('devuelve null si el producto no existe', async () => {
        expect(await productModel.getProductByIdModel('x')).toBeNull();
        expect(await productModel.updateProductModel('x', data)).toBeNull();
        expect(await productModel.deleteProductModel('x')).toBeNull();
    });
});

describe('Users model', () => {
    it('crea usuarios con rol user', async () => {
        await userModel.createUserModel('Ana', 'ana@example.com', 'hash');
        expect(readDocuments('users')).toEqual([
            { id: expect.any(String), name: 'Ana', email: 'ana@example.com', password: 'hash', role: 'user' },
        ]);
    });

    it('dos altas simultáneas con el mismo email crean un solo usuario', async () => {
        const create = () => userModel.createUserModel('Ana', 'ana@example.com', 'hash');
        const results = await Promise.all([create(), create()]);
        expect(results.filter(Boolean)).toHaveLength(1);
        expect(readDocuments('users')).toHaveLength(1);
    });

    it('trata como user a los usuarios guardados sin rol', async () => {
        seedDocument('users', 'u1', { email: 'ana@example.com', password: 'hash' });
        expect((await userModel.findUserByEmailModel('ana@example.com')).role).toBe('user');
    });

    it('cambia el rol, o devuelve false si el usuario no existe', async () => {
        seedDocument('users', 'u1', { email: 'ana@example.com', password: 'hash' });
        expect(await userModel.setUserRoleModel('ana@example.com', 'admin')).toBe(true);
        expect((await userModel.findUserByEmailModel('ana@example.com')).role).toBe('admin');
        expect(await userModel.setUserRoleModel('nadie@example.com', 'admin')).toBe(false);
    });
});
