import { beforeEach, describe, expect, it, vi } from 'vitest';
import { error } from '../../src/middlewares/error.middleware.js';
import { error404 } from '../../src/middlewares/error404.middleware.js';
import { AppError } from '../../src/utils/AppError.js';
import { createRes } from '../helpers/http.js';

const req = {
    method: 'POST',
    path: '/api/auth/login',
    body: { password: 'clave-secreta' },
    headers: { authorization: 'Bearer token-secreto' },
};
const handle = (err) => {
    const res = createRes();
    error(err, req, res, vi.fn());
    return { status: res.status.mock.calls[0][0], body: res.json.mock.calls[0][0] };
};

describe('error.middleware', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('muestra el mensaje y los detalles de un AppError', () => {
        const errors = [{ path: 'email', msg: 'Ingrese un email válido' }];
        expect(handle(new AppError(400, 'Datos inválidos', errors))).toEqual({
            status: 400,
            body: { ok: false, msg: 'Datos inválidos', errors },
        });
    });

    it('usa un mensaje por defecto si el AppError no trae uno', () => {
        const { status, body } = handle(new AppError(404));
        expect(status).toBe(404);
        expect(body).toEqual({ ok: false, msg: expect.stringContaining('Not Found') });
    });

    it('oculta el detalle de un error inesperado y lo registra', () => {
        const { status, body } = handle(new Error('permission-denied en users'));
        expect(status).toBe(500);
        expect(JSON.stringify(body)).not.toContain('permission-denied');
        expect(console.error).toHaveBeenCalledOnce();
    });

    it('no registra el body ni los headers', () => {
        handle(new Error('falla'));
        const log = JSON.stringify(console.error.mock.calls);
        expect(log).not.toContain('clave-secreta');
        expect(log).not.toContain('token-secreto');
    });

    it('oculta el mensaje de los errores 4xx de librerías y no los registra', () => {
        const err = Object.assign(new SyntaxError('Unexpected token en clave-secreta'), { status: 400 });
        const { status, body } = handle(err);
        expect(status).toBe(400);
        expect(JSON.stringify(body)).not.toContain('clave-secreta');
        expect(console.error).not.toHaveBeenCalled();
    });

    it.each([200, 700, 'abc', undefined])('responde 500 si el status es %s', (status) => {
        expect(handle(Object.assign(new Error(), { status })).status).toBe(500);
    });

    it('no usa el mensaje de 500 para un 4xx sin mensaje propio', () => {
        expect(handle(new AppError(418)).body.msg).not.toContain('Internal');
    });
});

describe('error404.middleware', () => {
    it('deriva un 404 al middleware de errores', () => {
        const next = vi.fn();
        error404({}, {}, next);
        expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 404 }));
    });
});
