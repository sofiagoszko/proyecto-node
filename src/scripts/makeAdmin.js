import { ROLES } from '../config/constants.js';
import { setUserRoleModel } from '../models/Users.js';

const email = process.argv[2]?.trim().toLowerCase();

const makeAdmin = async () => {
    if (!email) {
        throw new Error('Falta el email. Uso: npm run make-admin usuario@email.com');
    }

    const updated = await setUserRoleModel(email, ROLES.ADMIN);
    if (!updated) {
        throw new Error('No existe un usuario con ese email');
    }

    console.log('Listo: el usuario ahora es admin. Tiene que volver a iniciar sesión.');
};

try {
    await makeAdmin();
} catch (e) {
    console.error(e.message);
    process.exitCode = 1;
}
