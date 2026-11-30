import { Link } from 'react-router-dom';
import { Logo, Icon } from './Icon.jsx';

const slips = [
  ['Revise OS notes before Friday #exam', 'c-peach', '-5deg'],
  ['App idea: study buddy finder #ideas', 'c-mint', '3deg'],
  ['Read chapter 4 again', 'c-sky', '-2deg'],
];

// Shared split-screen layout for login + register
export default function AuthShell({ title, sub, children, footer }) {
  return (
    <div className="auth">
      <div className="auth-l">
        <Link to="/" className="brand"><Logo /> NoteSpace</Link>
        <div>
          <h1>Write it down.<br />Then actually remember it.</h1>
          <ul className="perks">
            <li><Icon n="check" /> Folders, tags and instant search</li>
            <li><Icon n="check" /> “Revise today” nudges after 7 days</li>
            <li><Icon n="check" /> Read-only share links in one click</li>
          </ul>
        </div>
        <div className="slips" aria-hidden="true">
          {slips.map(([t, c, r], i) => <div key={i} className={`slip ${c}`} style={{ '--r': r, '--i': i }}>{t}</div>)}
        </div>
      </div>
      <div className="auth-r">
        <div className="card authcard">
          <h2>{title}</h2>
          <p className="muted">{sub}</p>
          {children}
          <p className="alt">{footer}</p>
        </div>
      </div>
    </div>
  );
}
