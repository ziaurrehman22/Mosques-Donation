const CHANNEL_NAME = 'masjid_connect_realtime_v2';
let channel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') channel = new BroadcastChannel(CHANNEL_NAME);
} catch {
  channel = null;
}

export function broadcastChange(key) {
  try { channel?.postMessage({ key, ts: Date.now() }); } catch { /* ignore */ }
}

export function subscribeRealtime(callback) {
  const onMessage = (e) => { if (e?.data?.key) callback(e.data); };
  const onStorage = (e) => { if (e?.key) callback({ key: e.key, ts: Date.now() }); };
  channel?.addEventListener('message', onMessage);
  window.addEventListener('storage', onStorage);
  return () => {
    channel?.removeEventListener('message', onMessage);
    window.removeEventListener('storage', onStorage);
  };
}
