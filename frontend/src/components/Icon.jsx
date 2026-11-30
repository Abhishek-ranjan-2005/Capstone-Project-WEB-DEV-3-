const P = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  notes: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  folder: 'M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 8h.01',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  share: 'M4 12v7h16v-7M12 3v12M8 7l4-4 4 4',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A9.8 9.8 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 004.2-1M9.9 9.9a3 3 0 004.2 4.2',
  check: 'M5 12l5 5 10-10',
  restore: 'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5',
  users: 'M17 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M10 11a4 4 0 100-8 4 4 0 000 8zM21 20v-1a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  flame: 'M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
  user: 'M20 21a8 8 0 10-16 0M12 11a4 4 0 100-8 4 4 0 000 8z',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  pin: 'M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  out: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9',
  x: 'M6 6l12 12M18 6L6 18',
  dl: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  chevron: 'M6 9l6 6 6-6',
};

export const Icon = ({ n }) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>
);

export const Avatar = ({ name = '?', size = 38 }) => (
  <span className="av" style={{ width: size, height: size, fontSize: size * 0.45 }}>
    {name[0]?.toUpperCase()}
  </span>
);

export const Logo = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="var(--brand)" />
    <path d="M9 8h10l4 4v12H9z" fill="#fff" />
    <path d="M19 8v4h4" fill="#C9C3FF" />
    <path d="M12 16h8M12 20h6" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
