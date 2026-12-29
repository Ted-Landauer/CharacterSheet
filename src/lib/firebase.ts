// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDg9VbRYn_kW20ulzsx1xeNKewRPcbhIcg",
  authDomain: "charactersheet-cb9e7.firebaseapp.com",
  projectId: "charactersheet-cb9e7",
  storageBucket: "charactersheet-cb9e7.firebasestorage.app",
  messagingSenderId: "1057288331830",
  appId: "1:1057288331830:web:ea673cf822cd2df3d6ae97",
  measurementId: "G-MEMBREH7L4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);