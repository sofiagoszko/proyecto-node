import { beforeEach, describe, expect, it } from 'vitest';
import { openapi } from '../../src/docs/openapi.js';
import { createClient } from '../helpers/client.js';
import { resetDb } from '../helpers/fakeFirestore.js';

let client;

beforeEach(() => {
    resetDb();
    client = createClient();
});

describe('app', () => {
    it('GET /health responde sin datos internos', async () => {
        const res = await client.get('/health');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: 'ok' });
    });

    it('usa headers de seguridad y no revela que usa Express', async () => {
        const { headers } = await client.get('/health');
        expect(headers).toHaveProperty('content-security-policy');
        expect(headers).not.toHaveProperty('x-powered-by');
    });

    it('CORS permite solo los orígenes configurados', async () => {
        const allowed = await client.get('/api/products').set('Origin', 'https://front.test');
        const denied = await client.get('/api/products').set('Origin', 'https://otro.test');
        expect(allowed.headers['access-control-allow-origin']).toBe('https://front.test');
        expect(denied.headers).not.toHaveProperty('access-control-allow-origin');
    });

    it('responde 404 con el formato común en rutas inexistentes', async () => {
        const res = await client.get('/nada');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ ok: false, msg: 'Ruta no encontrada' });
    });

    it('responde 400 si el JSON está mal formado', async () => {
        const res = await client
            .post('/api/auth/login')
            .set('Content-Type', 'application/json')
            .send('{"email":');
        expect(res.status).toBe(400);
        expect(res.body.ok).toBe(false);
    });

    it('responde 413 si el body es demasiado grande', async () => {
        const res = await client.post('/api/auth/login').send({ email: 'x'.repeat(11 * 1024) });
        expect(res.status).toBe(413);
    });
});

describe('documentación', () => {
    it('sirve Swagger', async () => {
        const res = await client.get('/api/docs/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('swagger-ui');
    });

    it('todas las referencias del documento existen', () => {
        const refs = [...JSON.stringify(openapi).matchAll(/#\/components\/schemas\/(\w+)/g)];
        expect(refs.length).toBeGreaterThan(0);
        refs.forEach(([, name]) => expect(openapi.components.schemas).toHaveProperty(name));
    });
});
