import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as auth from '../../src/controllers/auth.controller.js';
import * as products from '../../src/controllers/products.controller.js';
import * as productModel from '../../src/models/Product.js';
import * as userModel from '../../src/models/Users.js';
import { createRes } from '../helpers/http.js';

vi.mock('../../src/models/Product.js');
vi.mock('../../src/models/Users.js');

const product = { id: 'p1', title: 'Mouse', description: 'd', price: 1, stock: 1 };
let res;

beforeEach(() => {
    vi.resetAllMocks();
    res = createRes();
});

describe('products.controller', () => {
    it('getProducts pasa la paginación al model y devuelve el cursor', async () => {
        productModel.getProductsModel.mockResolvedValue({ products: [product], nextCursor: 'p1' });
        await products.getProducts({ pagination: { limit: 1 } }, res);
        expect(productModel.getProductsModel).toHaveBeenCalledWith({ limit: 1 });
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ products: [product], nextCursor: 'p1' }),
        );
    });

    it('createProduct responde 201', async () => {
        productModel.createProductModel.mockResolvedValue(product);
        await products.createProduct({ body: product }, res);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ product }));
    });

    describe.each([
        ['getProductById', 'getProductByIdModel'],
        ['updateProduct', 'updateProductModel'],
        ['deleteProduct', 'deleteProductModel'],
    ])('%s', (controller, model) => {
        const req = { params: { id: 'p1' }, body: {} };

        it('responde 200 con el producto', async () => {
            productModel[model].mockResolvedValue(product);
            await products[controller](req, res);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ product }));
        });

        it('lanza 404 si no existe', async () => {
            productModel[model].mockResolvedValue(null);
            await expect(products[controller](req, res)).rejects.toMatchObject({ status: 404 });
        });

        it('propaga los errores del model', async () => {
            productModel[model].mockRejectedValue(new Error('base caída'));
            await expect(products[controller](req, res)).rejects.toThrow('base caída');
        });
    });
});

describe('auth.controller', () => {
    const body = { name: 'Ana', email: 'ana@example.com', password: 'StrongPass1.' };

    it('register guarda la contraseña hasheada y no la devuelve', async () => {
        userModel.createUserModel.mockResolvedValue({ id: 'u1', email: body.email });
        await auth.register({ body }, res);

        const [, , hash] = userModel.createUserModel.mock.calls[0];
        expect(hash).not.toBe(body.password);
        expect(await bcrypt.compare(body.password, hash)).toBe(true);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            message: expect.any(String),
            id: 'u1',
            email: body.email,
        });
    });

    it('register lanza 409 si el email existe', async () => {
        userModel.createUserModel.mockResolvedValue(null);
        await expect(auth.register({ body }, res)).rejects.toMatchObject({ status: 409 });
    });

    it('login devuelve un token con el rol del usuario', async () => {
        const password = await bcrypt.hash(body.password, 4);
        userModel.findUserByEmailModel.mockResolvedValue({ id: 'u1', role: 'admin', password });
        await auth.login({ body }, res);
        expect(jwt.decode(res.json.mock.calls[0][0].token)).toMatchObject({ id: 'u1', role: 'admin' });
    });

    it('login responde el mismo error si falla el email o la contraseña', async () => {
        const password = await bcrypt.hash('otra-clave', 4);
        userModel.findUserByEmailModel.mockResolvedValueOnce({ id: 'u1', role: 'user', password });
        const wrongPassword = await auth.login({ body }, res).catch((e) => e);
        userModel.findUserByEmailModel.mockResolvedValueOnce(null);
        const unknownEmail = await auth.login({ body }, res).catch((e) => e);

        expect(wrongPassword.status).toBe(401);
        expect(unknownEmail.status).toBe(401);
        expect(unknownEmail.message).toBe(wrongPassword.message);
    });

    it('login ejecuta bcrypt aunque el email no exista, para no revelarlo por el tiempo', async () => {
        const compare = vi.spyOn(bcrypt, 'compare');
        userModel.findUserByEmailModel.mockResolvedValue(null);
        await auth.login({ body }, res).catch(() => {});
        expect(compare).toHaveBeenCalledOnce();
    });
});
