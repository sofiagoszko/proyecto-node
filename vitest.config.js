import { realpathSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    // En Windows la terminal puede abrir el proyecto como c:\\ y Vitest falla si no es C:\\
    root: realpathSync.native('.'),
    test: {
        include: ['tests/**/*.test.js'],
        setupFiles: ['tests/setup.js'],
        restoreMocks: true,
        env: {
            JWT_SECRET: 'secreto-solo-para-tests',
            FIREBASE_PROJECT_ID: 'proyecto-de-test',
            FIRESTORE_EMULATOR_HOST: '127.0.0.1:1',
            CORS_ORIGINS: 'https://front.test',
            TRUST_PROXY_HOPS: '1',
        },
    },
});
