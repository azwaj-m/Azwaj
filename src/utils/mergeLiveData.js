/*! Azwaj | Copyright (c) 2026 Alingo Developers | Proprietary License */
/**
 * Merges seed/fallback items with live Firestore/backend items.
 * Live items win on matching id/uid; newly added live items stay at the top.
 */
export function mergeProfilesWithSeed(seedItems = [], liveItems = [], currentUser = null) {
  const byId = new Map();

  const normalize = (item) => {
    if (!item || typeof item !== "object") return null;
    const id = item.uid || item.id;
    if (!id) return null;
    return {
      ...item,
      id,
      uid: item.uid || id,
      fullName: item.fullName || item.name || item.displayName || "",
      displayName: item.displayName || item.fullName || item.name || "",
      photoURL:
        item.photoURL ||
        item.photo ||
        item.img ||
        (Array.isArray(item.photos) ? item.photos[0] : "") ||
        "",
      _isLive: Boolean(item._isLive),
    };
  };

  for (const item of Array.isArray(liveItems) ? liveItems : []) {
    const n = normalize({ ...item, _isLive: true });
    if (n) byId.set(n.id, n);
  }

  for (const item of Array.isArray(seedItems) ? seedItems : []) {
    const n = normalize({ ...item, _isLive: false });
    if (n && !byId.has(n.id)) byId.set(n.id, n);
  }

  if (currentUser && (currentUser.uid || currentUser.id)) {
    const id = currentUser.uid || currentUser.id;
    const prev = byId.get(id) || {};
    byId.set(id, { ...prev, ...currentUser, id, uid: id, _isLive: true });
  }

  return Array.from(byId.values());
}
