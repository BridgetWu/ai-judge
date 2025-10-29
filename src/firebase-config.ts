// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from '@firebase/firestore'

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC4uWkFULBIuD89N1tsq6opuWpxjQg-nKM", // hide the api key when uploading on github
  authDomain: "ai-judge-ab918.firebaseapp.com",
  projectId: "ai-judge-ab918",
  storageBucket: "ai-judge-ab918.firebasestorage.app",
  messagingSenderId: "754596437197",
  appId: "1:754596437197:web:766333df131a2421915d84",
  measurementId: "G-B2FLE1597Q"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);