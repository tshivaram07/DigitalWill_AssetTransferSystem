import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBGdOJCEiMPLmCIZXUBKSS561_J6R6OMHo",
  authDomain: "digital-will-9df70.firebaseapp.com",
  projectId: "digital-will-9df70",
  storageBucket: "digital-will-9df70.firebasestorage.app",
  messagingSenderId: "1071038491108",
  appId: "1:1071038491108:web:0bab3d4486a9f4909c3ff1",
  measurementId: "G-0Q2RZCSGT7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ---------- SIGNUP ----------
export function firebaseSignUp(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

// ---------- SIGNIN ----------
export function firebaseSignIn(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

// ---------- GOOGLE LOGIN ----------
const provider = new GoogleAuthProvider();

export function firebaseSignInWithGoogle() {
  return signInWithPopup(auth, provider);
}

// ---------- AUTH STATE LISTENER ----------
export function firebaseOnAuthStateChanged(callback) {
  return onAuthStateChanged(auth, callback);
}

// ---------- LOGOUT ----------
export function firebaseSignOut() {
  return signOut(auth);
}

// named export
export { auth };

// default export (optional)
export default auth;
