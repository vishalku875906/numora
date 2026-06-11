/* ============================================================
   CalcVerse - Firebase configuration
   ------------------------------------------------------------
   To turn ON real accounts + database (cross-device, multi-user)
   replace the YOUR_... placeholders below with the config from
   your Firebase project:
     Firebase console -> Project settings -> Your apps -> Web app.
   See FIREBASE-SETUP.md for the full step-by-step guide + rules.

   While the placeholders are present, CalcVerse runs in offline
   DEMO mode (accounts stored only in this browser). As soon as a
   real apiKey + projectId are filled in, real Firebase Auth +
   Firestore take over automatically - no other code changes.
   ============================================================ */
window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

/* Optional: emails that get admin (full control) when signed in with Firebase.
   These must also be granted in your Firestore security rules (see setup doc). */
window.CALCVERSE_ADMIN_EMAILS = [
  "vishalku879977@gmail.com"
];
