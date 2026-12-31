/*! Azwaj | Copyright (c) 2026 Alingo Developers | Proprietary License */
import { useEffect, useState } from "react";
import { collection, onSnapshot, limit, query } from "firebase/firestore";
import { db } from "../utils/firebase";
import { mergeProfilesWithSeed } from "../utils/mergeLiveData";
import { useUser } from "../context/UserContext";

export function useLiveProfiles(seedProfiles = []) {
  const { userData } = useUser();
  const [liveProfiles, setLiveProfiles] = useState([]);

  useEffect(() => {
    if (!db) return undefined;
    try {
      const q = query(collection(db, "users"), limit(100));
      const unsub = onSnapshot(
        q,
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, uid: d.id, ...d.data() }));
          setLiveProfiles(rows);
        },
        () => {
          // اگر rules کی وجہ سے فہرست بلاک ہو تو کم از کم موجودہ یوزر/seed محفوظ رہے
        }
      );
      return () => unsub();
    } catch {
      return undefined;
    }
  }, []);

  const currentUser = userData?._isLive ? userData : null;
  return mergeProfilesWithSeed(seedProfiles, liveProfiles, currentUser);
}
