import { beforeEach, describe, expect, it, vi } from 'vitest';

// Evita que el .env local complete las variables que cada test quita
vi.mock('dotenv', () => ({ default: { config: vi.fn() } }));

const loadEnv = async () => (await import('../../src/config/env.js')).env;

beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.stubEnv('FIRESTORE_EMULATOR_HOST', '');
    vi.stubEnv('JWT_SECRET', 'secreto');
    vi.stubEnv('FIREBASE_PROJECT_ID', 'proyecto');
    vi.stubEnv('FIREBASE_CLIENT_EMAIL', 'cuenta@proyecto.test');
    vi.stubEnv('FIREBASE_PRIVATE_KEY', 'linea1\\nlinea2');
    vi.stubEnv('CORS_ORIGINS', '');
    vi.stubEnv('TRUST_PROXY_HOPS', '');
    vi.stubEnv('PORT', '');
});

describe('env', () => {
    it('usa valores seguros por defecto', async () => {
        expect(await loadEnv()).toMatchObject({ port: 3000, corsOrigins: [], trustProxyHops: 0 });
    });

    it('restaura los saltos de línea de la clave privada', async () => {
        expect((await loadEnv()).firebase.privateKey).toBe('linea1\nlinea2');
    });

    it('interpreta la lista de orígenes', async () => {
        vi.stubEnv('CORS_ORIGINS', 'https://a.com/, https://b.com,,');
        expect((await loadEnv()).corsOrigins).toEqual(['https://a.com', 'https://b.com']);
    });

    it.each(['JWT_SECRET', 'FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY'])(
        'no arranca si falta %s',
        async (name) => {
            vi.stubEnv(name, '');
            await expect(loadEnv()).rejects.toThrow(name);
        },
    );

    it.each(['abc', '-1', '1.5'])('no arranca con TRUST_PROXY_HOPS=%s', async (value) => {
        vi.stubEnv('TRUST_PROXY_HOPS', value);
        await expect(loadEnv()).rejects.toThrow('TRUST_PROXY_HOPS');
    });
});
