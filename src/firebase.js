import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAoGoxvl45X22EP7FeTlUCJPI7GNuQ-a94",
    authDomain: "avaia-651e9.firebaseapp.com",
    projectId: "avaia-651e9",
    storageBucket: "avaia-651e9.firebasestorage.app",
    messagingSenderId: "384726231801",
    appId: "1:384726231801:web:c6395cf3660601ff9b1028",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
