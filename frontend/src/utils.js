export const words = (s = '') => (s.trim().match(/\S+/g) || []).length;
export const dayKey = (d) => new Date(d).toLocaleDateString('en-CA');
export const daysSince = (d) => Math.floor((Date.now() - new Date(d)) / 864e5);

export const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  const m = s / 60;
  if (m < 60) return `${Math.floor(m)}m ago`;
  const h = m / 60;
  if (h < 24) return `${Math.floor(h)}h ago`;
  const dd = h / 24;
  if (dd < 30) return `${Math.floor(dd)}d ago`;
  return new Date(d).toLocaleDateString();
};

// Backend has no colour field, so each note gets a stable paper colour from its id
const COLORS = ['c-paper', 'c-peach', 'c-mint', 'c-sky', 'c-rose', 'c-lilac'];
export const noteColor = (id = '') => COLORS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

export const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

// consecutive days (ending today or yesterday) with note activity
export const streakOf = (notes) => {
  const days = new Set(notes.map((n) => dayKey(n.updatedAt)));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
};

// cells for a 7-row calendar grid (columns = weeks)
export const heatCells = (notes, weeks = 16) => {
  const counts = {};
  notes.forEach((n) => {
    const k = dayKey(n.updatedAt);
    counts[k] = (counts[k] || 0) + 1;
  });
  const start = new Date();
  start.setDate(start.getDate() - (weeks * 7 - 1));
  const cells = Array.from({ length: start.getDay() }, (_, i) => ({ key: `pad${i}`, pad: true }));
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    if (d > new Date()) break;
    const k = dayKey(d);
    cells.push({ key: k, count: counts[k] || 0 });
  }
  return cells;
};

export const downloadJSON = (name, data) => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
};
