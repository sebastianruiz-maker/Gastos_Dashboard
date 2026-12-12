import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs, onSnapshot }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyApD2UHLVVr5daJlVoKhQBudvY2ki7aEXI",
  authDomain: "gastos-dashboard-d5a33.firebaseapp.com",
  projectId: "gastos-dashboard-d5a33",
  storageBucket: "gastos-dashboard-d5a33.firebasestorage.app",
  messagingSenderId: "64871524658",
  appId: "1:64871524658:web:71d37bc78ab9f6b59f8f2b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

window._fb = { auth, db, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged, doc, getDoc, setDoc, deleteDoc, collection, getDocs, onSnapshot };
window._fbReady = true;

// Procesar resultado de redirect (mobile) antes de arrancar
getRedirectResult(auth).catch(e => console.error('Redirect result error:', e)).finally(() => {
  if (window.onFbReady) window.onFbReady();
});
