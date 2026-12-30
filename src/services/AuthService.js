import { auth, googleProvider, db } from "../utils/firebase";
import { onAuthStateChanged, signInWithPopup, signOut, RecaptchaVerifier } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export const AuthService = {
  observeAuthState: (callback) => {
    // چیک کریں کہ کیا فائر بیس صحیح سے لوڈ ہوا ہے
    if (!auth) {
      return () => {};
    }

    return onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const docSnap = await getDoc(doc(db, "users", user.uid));
          callback(docSnap.exists() ? { ...user, ...docSnap.data() } : user);
        } else {
          callback(null);
        }
      } catch (e) {
        callback(null);
      }
    });
  },

  setupRecaptcha: (containerId = "recaptcha-container") => {
    try {
      if (typeof window === "undefined" || !auth) return null;
      const el = document.getElementById(containerId);
      if (!el) return null;

      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
          size: "invisible",
        });
      }
      return window.recaptchaVerifier;
    } catch (e) {
      return null;
    }
  },

  // سیلف ہیلنگ لاگ ان
  loginWithGoogle: async () => {
    try {
      if (!googleProvider) throw new Error("Google Provider not initialized");
      return await signInWithPopup(auth, googleProvider);
    } catch (e) {
      return null;
    }
  },

  logout: () => signOut(auth)
};
