import db from '../config/firebase.js';
import { COLLECTIONS } from '../config/constants.js';

const usersCollection = db.collection(COLLECTIONS.USERS);

export const findUserByEmailModel = async (email) => {
    try {
        const snapshot = await usersCollection.where('email', '==', email).limit(1).get();

        if(!snapshot.empty){
            const doc = snapshot.docs[0];
            return {
                id: doc.id,
                email: doc.data().email,
                password: doc.data().password,
            };
        }else{
            return null;
        }
    } catch (e) {
        console.error('Error al obtener el usuario: ', e);
        throw e;
    }
};

export const createUserModel = async (name, email, passHash) => {
    try {
        const userRef = await usersCollection.add({ name, email, password: passHash });

        return {
            id: userRef.id,
            email: email
        };
    } catch (e) {
        console.error('Error al crear el usuario: ', e);
        throw e;
    }
}
