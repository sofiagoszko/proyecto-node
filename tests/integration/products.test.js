import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, createClient } from '../helpers/client.js';
import { breakDb, readDocuments, resetDb, seedDocument } from '../helpers/fakeFirestore.js';

const data = { title: 'Monitor 24"', description: 'Full HD', price: 10.5, stock: 0 };
let client;

beforeEach(() => {
    resetDb();
    client = createClient();
});

const asAdmin = (method, path) => client[method](path).set('Authorization', bearer('admin'));

describe('GET /api/products', () => {
    it('responde una lista vacía si no hay productos', async () => {
        const res = await client.get('/api/products');
        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ products: [], nextCursor: null });
    });

    it('recorre todas las páginas sin repetir ni saltear productos', async () => {
        const ids = Array.from({ length: 25 }, (_, i) => `p${String(i).padStart(2, '0')}`);
        ids.forEach((id) => seedDocument('products', id, data));

        const seen = [];
        let cursor;
        do {
            const { body } = await client
                .get('/api/products')
                .query({ limit: 10, ...(cursor && { cursor }) });
            seen.push(...body.products.map(({ id }) => id));
            cursor = body.nextCursor;
        } while (cursor && seen.length < 100);

        expect(seen).toEqual(ids);
    });

    it('nunca devuelve más de 100 productos', async () => {
        Array.from({ length: 120 }, (_, i) => seedDocument('products', `p${i}`, data));
        const res = await client.get('/api/products?limit=99999');
        expect(res.body.products).toHaveLength(100);
    });

    it('rechaza una paginación inválida', async () => {
        expect((await client.get('/api/products?limit=0')).status).toBe(400);
    });
});

describe('GET /api/products/:id', () => {
    it('devuelve el producto', async () => {
        seedDocument('products', 'p1', data);
        const res = await client.get('/api/products/p1');
        expect(res.status).toBe(200);
        expect(res.body.product).toEqual({ ...data, id: 'p1' });
    });

    it('responde 404 si no existe', async () => {
        expect((await client.get('/api/products/nada')).status).toBe(404);
    });

    it.each(['a%2Fb', 'a%2Fb%2Fc', '%zz'])('responde 400 para el id %s', async (id) => {
        expect((await client.get(`/api/products/${id}`)).status).toBe(400);
    });

    it('responde un 500 genérico si falla la base', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        breakDb(new Error('permission-denied'));
        const res = await client.get('/api/products/p1');
        expect(res.status).toBe(500);
        expect(res.text).not.toContain('permission-denied');
    });
});

describe('escritura de productos como admin', () => {
    it('crea, modifica y borra', async () => {
        const created = await asAdmin('post', '/api/products').send(data);
        expect(created.status).toBe(201);
        const { id } = created.body.product;

        const updated = await asAdmin('put', `/api/products/${id}`).send({ ...data, stock: 5 });
        expect(updated.status).toBe(200);
        expect(updated.body.product).toEqual({ ...data, stock: 5, id });

        expect((await asAdmin('delete', `/api/products/${id}`)).status).toBe(200);
        expect((await client.get(`/api/products/${id}`)).status).toBe(404);
    });

    it('no guarda campos desconocidos ni deja elegir el id', async () => {
        const res = await asAdmin('post', '/api/products').send({ ...data, id: 'falso', admin: true });
        expect(res.body.product.id).not.toBe('falso');
        expect(readDocuments('products')).toEqual([{ ...data, id: res.body.product.id }]);
    });

    it('no guarda nada si los datos son inválidos', async () => {
        const res = await asAdmin('post', '/api/products').send({ ...data, title: '   ' });
        expect(res.status).toBe(400);
        expect(readDocuments('products')).toEqual([]);
    });

    it('responde 404 al modificar o borrar un producto inexistente', async () => {
        expect((await asAdmin('put', '/api/products/nada').send(data)).status).toBe(404);
        expect((await asAdmin('delete', '/api/products/nada')).status).toBe(404);
    });
});
