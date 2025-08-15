import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-analytics.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDR0lymL6mzibO0EHyZOxNNo4z4Yr704NI",
  authDomain: "vellod-store.firebaseapp.com",
  projectId: "vellod-store",
  storageBucket: "vellod-store.firebasestorage.app",
  messagingSenderId: "1023857012504",
  appId: "1:1023857012504:web:dedb8d75a1683b7396f86d",
  measurementId: "G-7GV2Q76SL0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const analytics = getAnalytics(app);
const auth = getAuth(app);

// db 객체를 전역적으로 사용하기 위해 window에 할당
window.db = db;

// 로그인 사용자 확인용
window.auth = auth;
window.signInWithEmailAndPassword = signInWithEmailAndPassword;
window.onAuthStateChanged = onAuthStateChanged;
window.signOut = signOut;

// submitForm 함수를 전역으로 사용할 경우
window.addDoc = addDoc;
window.collection = collection;
window.onSnapshot = onSnapshot;
window.query = query;
window.orderBy = orderBy;