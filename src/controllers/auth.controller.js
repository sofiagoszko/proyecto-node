import bcrypt from 'bcrypt';
import { BCRYPT_ROUNDS } from '../config/constants.js';
import { createUserModel, findUserByEmailModel } from '../models/Users.js';
import { AppError } from '../utils/AppError.js';
import { generateToken } from '../utils/token.generator.js';

export const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await findUserByEmailModel(email);
    const valid = user && await bcrypt.compare(password, user.password);

    if (!valid) {
        throw new AppError(401);
    }

    res.status(200).json({
        message: 'Bienvenido/a!',
        token: generateToken(user.id),
    });
};

export const register = async (req, res) => {
    const { name, email, password } = req.body;

    const passHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await createUserModel(name, email, passHash);

    if (!user) {
        throw new AppError(409, 'Email ya registrado');
    }

    res.status(201).json({
        message: 'Bienvenido/a!',
        id: user.id,
        email: user.email,
    });
};
