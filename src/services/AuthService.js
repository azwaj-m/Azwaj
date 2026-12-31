/*! Azwaj | Copyright (c) 2026 Alingo Developers | Proprietary License */
import { auth, googleProvider, db } from "../utils/firebase";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore";

function normalizePhoneNumber(phoneNumber) {
  let raw = String(phoneNumber || "").trim().replace(/[\s\-()]/g, "");
  if (!raw) return "";
  if (raw.startsWith("+")) return raw;
  if (raw.startsWith("00")) return "+" + raw.slice(2);
  if (raw.startsWith("03") && raw.length === 11) return "+92" + raw.slice(1);
  if (raw.startsWith("92") && raw.length >= 11) return "+" + raw;
  return "+" + raw;
}

function phoneToInternalAuthEmail(phoneNumber) {
  const digits = String(phoneNumber || "").replace(/\D/g, "");
  return `p_${digits}@azwaj-auth.local`;
}

export const AuthService = {
  observeAuthState: (callback) => {
    if (!auth) return () => {};
    return onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) return callback(null);
        const docSnap = await getDoc(doc(db, "users", user.uid));
        callback(docSnap.exists() ? { id: user.uid, ...docSnap.data(), uid: user.uid } : { id: user.uid, uid: user.uid, email: user.email });
      } catch {
        callback({ id: user.uid, uid: user.uid, email: user.email });
      }
    });
  },

  setupRecaptcha: (containerId = "recaptcha-container") => {
    try {
      if (typeof window === "undefined" || !auth) return null;
      const el = document.getElementById(containerId);
      if (!el) return null;
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, { size: "invisible" });
      }
      return window.recaptchaVerifier;
    } catch {
      return null;
    }
  },

  checkIfPhoneExists: async (phoneNumber) => {
    try {
      const normalized = normalizePhoneNumber(phoneNumber);
      if (!normalized || !db) return false;
      const q = query(collection(db, "users"), where("phoneNumber", "==", normalized));
      const snap = await getDocs(q);
      return !snap.empty;
    } catch {
      return false;
    }
  },

  sendOTP: async (phoneNumber) => {
    if (!auth) throw new Error("Firebase Auth not ready");
    const verifier = AuthService.setupRecaptcha("recaptcha-container");
    const normalized = normalizePhoneNumber(phoneNumber);
      if (!normalized) throw new Error("درست موبائل نمبر درج کریں۔");
      const confirmation = await signInWithPhoneNumber(auth, normalized, verifier);
    window.__azwajOtpConfirmation = confirmation;
    return confirmation;
  },

  verifyOTP: async (otpCode) => {
    const confirmation = typeof window !== "undefined" ? window.__azwajOtpConfirmation : null;
    if (!confirmation) throw new Error("OTP session expired. Please request a new code.");
    const cred = await confirmation.confirm(String(otpCode || "").trim());
    return cred.user;
  },

  loginWithPhoneAndPassword: async (phoneNumber, password) => {
    if (!auth) throw new Error("Firebase Auth not ready");
    const email = phoneToInternalAuthEmail(phoneNumber);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, "users", cred.user.uid));
    return snap.exists() ? { id: cred.user.uid, uid: cred.user.uid, ...snap.data() } : cred.user;
  },

  registerWithPhoneAndPassword: async (phoneNumber, password) => {
    if (!auth) throw new Error("Firebase Auth not ready");
    const email = phoneToInternalAuthEmail(phoneNumber);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return cred.user;
  },

  saveUserToFirestore: async (user, extraData = {}) => {
    if (!user?.uid || !db) return null;
    const payload = {
      uid: user.uid,
      phoneNumber: normalizePhoneNumber(extraData.phoneNumber || user.phoneNumber || ""),
      updatedAt: serverTimestamp(),
      ...(() => { const { customPassword, password, ...safe } = extraData || {}; return safe; })(),
    };
    await setDoc(doc(db, "users", user.uid), payload, { merge: true });
    return { id: user.uid, ...payload };
  },

  loginWithGoogle: async () => {
      if (!googleProvider || !auth) throw new Error("Google Provider not initialized");
      const cred = await signInWithPopup(auth, googleProvider);
      return cred?.user ? { id: cred.user.uid, uid: cred.user.uid, displayName: cred.user.displayName, email: cred.user.email, photoURL: cred.user.photoURL } : null;
    },

  logout: () => (auth ? signOut(auth) : Promise.resolve()),
};
