import { initializeApp } from "firebase/app";

import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD4yaL0vIyUp6vIB-vkX-3tmR7C7L5qYRk",
  authDomain: "financely-rec-1c8d7.firebaseapp.com",
  projectId: "financely-rec-1c8d7",
  storageBucket: "financely-rec-1c8d7.appspot.com",
  messagingSenderId: "580697300715",
  appId: "1:580697300715:web:ea4ff135efc46d58ae68ae",
  measurementId: "G-4F6YKSKY7G"
};


const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
export { db, auth, provider, doc, setDoc };
