import { vi } from 'vitest';

export const createRes = () => {
    const res = {};
    res.status = vi.fn(() => res);
    res.json = vi.fn(() => res);
    return res;
};

export const runValidation = async (middlewares, req) => {
    for (const middleware of middlewares) {
        try {
            await new Promise((resolve, reject) => {
                const next = (error) => (error ? reject(error) : resolve());
                Promise.resolve(middleware(req, createRes(), next)).catch(reject);
            });
        } catch (error) {
            return error;
        }
    }
    return null;
};
