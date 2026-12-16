import db from '../config/firebase.js';
import { COLLECTIONS, ROLES } from '../config/constants.js';

const usersCollection = db.collection(COLLECTIONS.USERS);

const queryByEmail = (email) => usersCollection.where('email', '==', email).limit(1);

export const findUserByEmailModel = async (email) => {
    const snapshot = await queryByEmail(email).get();

    if (snapshot.empty) {
        return null;
    }

    const [doc] = snapshot.docs;
    const { password, role = ROLES.USER } = doc.data();
    return { id: doc.id, email, password, role };
};

export const createUserModel = (name, email, passHash) =>
    db.runTransaction(async (transaction) => {
        const existing = await transaction.get(queryByEmail(email));

        if (!existing.empty) {
            return null;
        }

        const userRef = usersCollection.doc();
        transaction.create(userRef, { name, email, password: passHash, role: ROLES.USER });
        return { id: userRef.id, email };
    });

export const setUserRoleModel = async (email, role) => {
    const user = await findUserByEmailModel(email);

    if (!user) {
        return false;
    }

    await usersCollection.doc(user.id).update({ role });
    return true;
};
