/**
 * Firebase Web App configuration.
 *
 * Values follow the standard Vite pattern: build-time environment variables
 * (VITE_FIREBASE_*) take precedence; the literals below are a baked fallback
 * read from the project .env so the site always connects to Firebase, even
 * when the host (e.g. Vercel) has no environment variables configured.
 * A Firebase web config identifies the project only - access is protected by
 * firestore.rules / storage.rules, not by the config itself.
 */
const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? "AIzaSyBTnEBHKPjyx5tjnK2y8Q8hkviKkjZz10c",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? "instagram-user-auth-login.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? "instagram-user-auth-login",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? "instagram-user-auth-login.firebasestorage.app",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "302268018934",
  appId: env.VITE_FIREBASE_APP_ID ?? "1:302268018934:web:1c271c957d01be48563cd7",
} as const;
