import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBlUxplRSCJRB1STTok9yBej2S__64yHWo",
  authDomain: "campus-connect-4aaa0.firebaseapp.com",
  projectId: "campus-connect-4aaa0",
  storageBucket: "campus-connect-4aaa0.firebasestorage.app",
  messagingSenderId: "184332543406",
  appId: "1:184332543406:web:6675d0f16e8b1f568b943f",
  measurementId: "G-84JEF1T1HH"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
} else {
  firebase.app(); 
}

export const auth = firebase.auth();
export const db = firebase.firestore();
export const storage = firebase.storage();
export default firebase;