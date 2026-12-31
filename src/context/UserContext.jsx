/*! Azwaj | Copyright (c) 2026 Alingo Developers | Proprietary License */
import React, { createContext, useContext, useState, useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../utils/firebase";
import { AuthService } from "../services/AuthService";

const UserContext = createContext();

const FALLBACK_USER = {
  uid: "u101",
  displayName: "صارف (User)",
  email: "user@azwaj.com",
  photoURL: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=150",
  age: 26,
  jobKey: "developer",
  cityKey: "lahore",
  premiumStatus: true,
  _isLive: false,
};

export const UserProvider = ({ children }) => {
  const [userData, setUserData] = useState(FALLBACK_USER);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let unsubDoc = () => {};

    const unsubAuth = AuthService.observeAuthState((authUser) => {
      unsubDoc();

      if (!authUser || !authUser.uid) {
        setUserData((prev) => ({ ...FALLBACK_USER, ...prev, _isLive: false }));
        setLoading(false);
        return;
      }

      const uid = authUser.uid;
      setUserData((prev) => ({
        ...prev,
        ...authUser,
        id: uid,
        uid,
        displayName: authUser.displayName || authUser.fullName || prev.displayName,
        _isLive: true,
      }));

      if (db) {
        try {
          unsubDoc = onSnapshot(
            doc(db, "users", uid),
            (snap) => {
              if (snap.exists()) {
                const data = snap.data();
                setUserData((prev) => ({
                  ...prev,
                  ...data,
                  id: uid,
                  uid,
                  displayName: data.displayName || data.fullName || authUser.displayName || prev.displayName,
                  _isLive: true,
                }));
              }
            },
            () => {
              // Permission/network error پر موجودہ سیشن کو ٹوٹنے نہ دیں
            }
          );
        } catch {
          // ignore
        }
      }
      setLoading(false);
    });

    return () => {
      unsubDoc();
      if (typeof unsubAuth === "function") unsubAuth();
    };
  }, []);

  const updateProfileData = (newData) => {
    setUserData((prev) => ({
      ...prev,
      ...newData,
    }));
  };

  return (
    <UserContext.Provider value={{ userData, setUserData, loading, updateProfileData }}>
      {!loading && children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    return {
      userData: FALLBACK_USER,
      loading: false,
      updateProfileData: () => {},
    };
  }
  return context;
};
