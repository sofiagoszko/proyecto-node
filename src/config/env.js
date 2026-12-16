import dotenv from 'dotenv';
import { DEFAULT_PORT } from './constants.js';

dotenv.config({ quiet: true });

const useEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

const required = ['JWT_SECRET', 'FIREBASE_PROJECT_ID'];
if (!useEmulator) {
    required.push('FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY');
}

const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}. Revisá .env.example`);
}

const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error('TRUST_PROXY_HOPS debe ser un entero mayor o igual a 0');
}

const corsOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

export const env = {
    port: process.env.PORT || DEFAULT_PORT,
    corsOrigins,
    trustProxyHops,
    jwtSecret: process.env.JWT_SECRET,
    firebase: {
        useEmulator,
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
};
