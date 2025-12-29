// firebase.js - This file connects your app to Firebase
// Think of this as the "bridge" between your app and Google's cloud services

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Get config from .env file
// REACT_APP_ prefix means React can access these values
const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

// Initialize Firebase - this connects to Google's servers
const app = initializeApp(firebaseConfig);

// Get Firebase Authentication
// This handles user signup, login, logout
export const auth = getAuth(app);

// Get Firestore Database
// This is where we store all the issues
export const db = getFirestore(app);

// Export 'app' in case we need it later
export default app;
