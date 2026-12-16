import { describe, expect, it } from 'vitest';
import { validateProduct } from '../../src/middlewares/validateProduct.js';
import { runValidation } from '../helpers/http.js';

const valid = { title: 'Mouse', description: 'Inalámbrico', price: 10.5, stock: 3 };
const validate = async (changes) => {
    const req = { body: { ...valid, ...changes } };
    const error = await runValidation(validateProduct, req);
    return { error, body: req.body };
};

describe('validateProduct', () => {
    it('acepta un producto válido', async () => {
        const { error, body } = await validate();
        expect(error).toBeNull();
        expect(body).toEqual(valid);
    });

    it('acepta stock 0 para productos agotados', async () => {
        const { error, body } = await validate({ stock: 0 });
        expect(error).toBeNull();
        expect(body.stock).toBe(0);
    });

    it('convierte a número los valores numéricos enviados como texto', async () => {
        const { body } = await validate({ price: '10.5', stock: '3' });
        expect(body).toMatchObject({ price: 10.5, stock: 3 });
    });

    it('guarda el texto sin espacios sobrantes y sin escapar comillas', async () => {
        const { body } = await validate({ title: '  Monitor 24"  ' });
        expect(body.title).toBe('Monitor 24"');
    });

    it('descarta los campos que no son del producto', async () => {
        const { body } = await validate({ id: 'falso', admin: true });
        expect(body).toEqual(valid);
    });

    it.each([
        ['title', '   '],
        ['title', 123],
        ['title', ['Mouse']],
        ['title', 'a'.repeat(51)],
        ['title', undefined],
        ['description', ''],
        ['description', 'a'.repeat(101)],
        ['price', 0],
        ['price', -1],
        ['price', 'abc'],
        ['price', [1, 2]],
        ['price', null],
        ['stock', -1],
        ['stock', 1.5],
        ['stock', [1]],
        ['stock', undefined],
    ])('rechaza %s = %j', async (field, value) => {
        const { error } = await validate({ [field]: value });
        expect(error.status).toBe(400);
        expect(error.errors).toEqual([{ path: field, msg: expect.any(String) }]);
    });

    it('acepta los largos máximos exactos', async () => {
        const { error } = await validate({ title: 'a'.repeat(50), description: 'a'.repeat(100) });
        expect(error).toBeNull();
    });
});
