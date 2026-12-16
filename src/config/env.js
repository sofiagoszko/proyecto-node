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

export const env = {
    port: process.env.PORT || DEFAULT_PORT,
    jwtSecret: process.env.JWT_SECRET,
    firebase: {
        useEmulator,
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
};
