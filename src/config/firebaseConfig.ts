import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
    apiKey: "AIzaSyAdGqBWhkq55W6DQ-3curcyj38LqYVHu-U",
    authDomain: "fluvex.firebaseapp.com",
    projectId: "fluvex",
    messagingSenderId: "142133656234",
    appId: "1:142133656234:web:d0152be95f2355468e2ed3",
    measurementId: "G-QYKWCK2ZRV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

