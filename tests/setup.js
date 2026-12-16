import { vi } from 'vitest';

vi.mock('../src/config/firebase.js', async () => {
    const { fakeDb } = await import('./helpers/fakeFirestore.js');
    return { default: fakeDb };
});
