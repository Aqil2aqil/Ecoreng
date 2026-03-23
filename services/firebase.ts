import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getDatabase, 
  ref, 
  onValue, 
  set, 
  push, 
  update, 
  increment, 
  get,
  remove
} from "firebase/database";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  updateProfile
} from "firebase/auth";

const firebaseConfig = {
  apiKey: 'AIzaSyCNedNjeOt_HRFZr4gtYxobDDamoMAKT9M',
  authDomain: 'eco-reng.firebaseapp.com',
  projectId: 'eco-reng',
  storageBucket: 'eco-reng.firebasestorage.app',
  messagingSenderId: '355532616759',
  appId: '1:355532616759:web:57ab49b8f7a8c75c23bbb2',
  // Corrected the regional URL string
  databaseURL: 'https://eco-reng-default-rtdb.europe-west1.firebasedatabase.app'
};

// Singleton initialization
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Get specific service instances attached to the app
export const auth = getAuth(app);
export const db = getDatabase(app);
export const googleProvider = new GoogleAuthProvider();

export {
  ref,
  onValue,
  set,
  push,
  update,
  increment,
  get,
  remove,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile
};

console.log("✅ EcoRenq: Firebase Auth & Database services linked and initialized.");