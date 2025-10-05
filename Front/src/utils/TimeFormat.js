export function formatTimestamp(ts) {
  if (!ts || ts === '0') return '—';
  const n = Number(ts);
  if (!Number.isFinite(n) || n <= 0) return '—';
  const d = new Date(n * 1000);
  return d.toLocaleString();
}
export function formatRelative(ts) {
  if (!ts || ts === '0') return '';
  const n = Number(ts);
  const now = Math.floor(Date.now() / 1000);
  let diff = n - now;
  const past = diff < 0;
  diff = Math.abs(diff);
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  const parts = [];
  if (d) parts.push(d + 'd');
  if (h) parts.push(h + 'h');
  if (m) parts.push(m + 'm');
  if (!d && !h && s) parts.push(s + 's');
  const core = parts.slice(0,3).join(' ');
  return past ? core + ' ago' : 'in ' + core;
}
export function formatDuration(startTs, endTs) {
  if (!startTs || !endTs || endTs === '0') return 'No expiry';
  const start = Number(startTs);
  const end = Number(endTs);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return '≤1s';
  let diff = end - start;
  const d = Math.floor(diff / 86400); diff %= 86400;
  const h = Math.floor(diff / 3600); diff %= 3600;
  const m = Math.floor(diff / 60);
  const s = diff % 60;
  const parts = [];
  if (d) parts.push(d + 'd');
  if (h) parts.push(h + 'h');
  if (m) parts.push(m + 'm');
  if (!d && s && !h && !m) parts.push(s + 's');
  return parts.join(' ');
}
export function isExpired(expiresAt) {
  if (!expiresAt || expiresAt === '0') return false;
  return Number(expiresAt) <= Math.floor(Date.now()/1000);
}