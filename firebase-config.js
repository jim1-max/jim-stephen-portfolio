import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// TODO: Replace with your Firebase project configuration
const firebaseConfig = {
    apiKey: "AIzaSyBVMd4zIGkSPdB24L0ow5hWYOETgORSjZU",
    authDomain: "jim-stephen-portfolio.firebaseapp.com",
    projectId: "jim-stephen-portfolio",
    storageBucket: "jim-stephen-portfolio.firebasestorage.app",
    messagingSenderId: "954549814166",
    appId: "1:954549814166:web:480d8a427219de726753b7",
    measurementId: "G-9DW9P63QBX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
