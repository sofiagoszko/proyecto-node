import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, createClient } from '../helpers/client.js';
import { breakDb, readDocuments, resetDb } from '../helpers/fakeFirestore.js';

const user = { name: 'Ana', email: 'ana@example.com', password: 'StrongPass1.' };
let client;

beforeEach(() => {
    resetDb();
    client = createClient();
});

const register = (changes) => client.post('/api/auth/register').send({ ...user, ...changes });
const login = (changes) => client.post('/api/auth/login').send({ ...user, ...changes });

describe('POST /api/auth/register', () => {
    it('crea el usuario sin devolver la contraseña', async () => {
        const res = await register();
        expect(res.status).toBe(201);
        expect(res.body).toEqual({ message: expect.any(String), id: expect.any(String), email: user.email });
        expect(readDocuments('users')[0].password).not.toBe(user.password);
    });

    it('ignora un intento de registrarse como admin', async () => {
        await register({ role: 'admin' });
        expect(readDocuments('users')[0].role).toBe('user');
    });

    it('responde 409 si el email existe, aunque cambien las mayúsculas', async () => {
        await register();
        const res = await register({ email: 'ANA@example.com' });
        expect(res.status).toBe(409);
        expect(res.body).toEqual({ ok: false, msg: 'Email ya registrado' });
    });

    it('no devuelve la contraseña cuando es inválida', async () => {
        const res = await register({ password: 'claveDebil' });
        expect(res.status).toBe(400);
        expect(res.text).not.toContain('claveDebil');
    });

    it('responde un 500 genérico si falla la base', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        breakDb(new Error('permission-denied'));
        const res = await register();
        expect(res.status).toBe(500);
        expect(res.text).not.toContain('permission-denied');
    });
});

describe('POST /api/auth/login', () => {
    it('devuelve un token que la API acepta', async () => {
        await register();
        const { status, body } = await login();
        expect(status).toBe(200);

        // 403 y no 401: el token es válido, pero el usuario no es admin
        const res = await client.delete('/api/products/x').set('Authorization', `Bearer ${body.token}`);
        expect(res.status).toBe(403);
    });

    it('responde igual si falla el email o la contraseña', async () => {
        await register();
        const wrongPassword = await login({ password: 'otra' });
        const unknownEmail = await login({ email: 'nadie@example.com' });
        expect(wrongPassword.status).toBe(401);
        expect(unknownEmail.status).toBe(401);
        expect(unknownEmail.body).toEqual(wrongPassword.body);
    });
});

describe('límite de requests', () => {
    it('bloquea el intento 11 de login, sin afectar a otras IP', async () => {
        for (let i = 0; i < 10; i++) {
            expect((await client.post('/api/auth/login').send({})).status).toBe(400);
        }
        const blocked = await login();
        expect(blocked.status).toBe(429);
        expect(blocked.body.ok).toBe(false);
        expect((await createClient().post('/api/auth/login').send({})).status).toBe(400);
    });

    it('no se esquiva agregando IP falsas al header', async () => {
        const spoof = (i) => createClient(`1.1.1.${i}, 10.9.9.9`).post('/api/auth/login').send({});
        for (let i = 0; i < 10; i++) {
            await spoof(i);
        }
        expect((await spoof(99)).status).toBe(429);
    });
});

describe('permisos', () => {
    it.each([
        ['post', '/api/products'],
        ['put', '/api/products/p1'],
        ['delete', '/api/products/p1'],
    ])('%s %s exige token y rol admin', async (method, path) => {
        expect((await client[method](path)).status).toBe(401);
        expect((await client[method](path).set('Authorization', bearer('user'))).status).toBe(403);
    });
});
