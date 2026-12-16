import { Router } from 'express';
import { login, register } from '../controllers/auth.controller.js';
import { authLimiter } from '../middlewares/rateLimit.middleware.js';
import { validateLogin } from '../middlewares/validateLogin.js';
import { validateRegister } from '../middlewares/validateRegister.js';

const router = Router();

router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);

export default router;

