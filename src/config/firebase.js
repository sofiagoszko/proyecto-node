import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { env } from './env.js';

const { useEmulator, projectId, clientEmail, privateKey } = env.firebase;

const app = initializeApp(
    useEmulator
        ? { projectId }
        : { credential: cert({ projectId, clientEmail, privateKey }) }
);

const db = getFirestore(app);

export default db;