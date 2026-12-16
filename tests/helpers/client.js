import request from 'supertest';
import app from '../../src/app.js';
import { generateToken } from '../../src/utils/token.generator.js';

let lastIp = 0;

export const createClient = (ip = `10.0.0.${++lastIp}`) => request.agent(app).set('X-Forwarded-For', ip);

export const bearer = (role) => `Bearer ${generateToken({ id: 'usuario-test', role })}`;
