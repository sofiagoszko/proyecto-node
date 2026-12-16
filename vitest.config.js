import { defineConfig } from 'vitest/config';

export default defineConfig({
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
