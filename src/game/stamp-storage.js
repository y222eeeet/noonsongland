const prefix = 'noonsongland-stamps:';
const noticePrefix = 'noonsongland-stamp-notice:';
const pending = 'pending';

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function syncStampIdentity(playerId) {
  if (!playerId) return;
  const alreadyOwned = new Set(read(prefix + playerId));
  for (const base of [prefix, noticePrefix]) {
    const staged = read(base + pending).filter(id => base !== noticePrefix || !alreadyOwned.has(id));
    if (!staged.length) {
      localStorage.removeItem(base + pending);
      continue;
    }
    localStorage.setItem(base + playerId, JSON.stringify([...new Set([...read(base + playerId), ...staged])]));
    localStorage.removeItem(base + pending);
  }
}

export function readStamps(playerId) {
  syncStampIdentity(playerId);
  return new Set(read(prefix + (playerId || pending)));
}

export function recordStamp(id, playerId) {
  const key = playerId || pending;
  const stamps = readStamps(playerId);
  if (stamps.has(id)) return false;
  stamps.add(id);
  localStorage.setItem(prefix + key, JSON.stringify([...stamps]));
  const notices = new Set(read(noticePrefix + key));
  notices.add(id);
  localStorage.setItem(noticePrefix + key, JSON.stringify([...notices]));
  return true;
}

export function hasStampNotice(playerId) {
  syncStampIdentity(playerId);
  return read(noticePrefix + (playerId || pending)).length > 0;
}

export function clearStampNotice(playerId) {
  syncStampIdentity(playerId);
  localStorage.removeItem(noticePrefix + (playerId || pending));
}
