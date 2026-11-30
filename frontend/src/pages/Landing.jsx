import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Icon, Logo } from '../components/Icon.jsx';

const features = [
  ['folder', 'Folders that nest', 'Organise notes in folders inside folders, the way your brain already does.'],
  ['tag', 'Tags & instant search', 'Tag anything, then find it by title or content in a blink.'],
  ['clock', 'Revise today', 'Notes you haven’t opened for 7 days float back up, so nothing is forgotten.'],
  ['link', 'Share read-only', 'Send one link. Friends can read, never edit, and you can stop it anytime.'],
  ['restore', 'Safe trash', 'Deleted by mistake? Restore it. Gone for good only when you say so.'],
  ['lock', 'Private by default', 'Secure login with rotating tokens. Only you see your notes.'],
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="land">
      <header className="lnav">
        <Link to="/" className="brand"><Logo /> NoteSpace</Link>
        <nav>
          {user ? (
            <Link to="/app" className="btn brand-btn">Open app <Icon n="arrow" /></Link>
          ) : (
            <>
              <Link to="/login" className="tl">Log in</Link>
              <Link to="/register" className="btn brand-btn">Get started</Link>
            </>
          )}
        </nav>
      </header>

      <section className="lhero">
        <div className="blob b1" /><div className="blob b2" />
        <div className="lcopy">
          <span className="eyebrow"><Icon n="spark" /> Notes with a memory</span>
          <h1>Notes that remind you <em>to remember.</em></h1>
          <p className="lead">NoteSpace keeps your folders, tags and ideas in one calm place, then nudges you to revisit what you wrote before it fades.</p>
          <div className="cta">
            <Link to={user ? '/app' : '/register'} className="btn brand-btn big">{user ? 'Open your notes' : 'Start writing free'} <Icon n="arrow" /></Link>
            {!user && <Link to="/login" className="btn big">I have an account</Link>}
          </div>
        </div>

        <div className="lvisual" aria-hidden="true">
          <div className="card mock">
            <div className="mockbar"><i /><i /><i /></div>
            <div className="mockbody">
              <div className="mockside">
                <b>All notes</b><span>Semester 5</span><span>Projects</span><span>Ideas</span>
              </div>
              <div className="mockmain">
                <div className="mini c-peach"><b>DBMS revision</b><span>Normal forms, joins, indexes…</span></div>
                <div className="mini c-mint"><b>Capstone plan</b><span>Auth, notes, share links</span></div>
                <div className="mini c-sky"><b>Reading list</b><span>Three books this month</span></div>
              </div>
            </div>
          </div>
          <div className="float f1 c-lilac"><Icon n="clock" /> 3 notes to revise today</div>
          <div className="float f2 c-rose"><Icon n="flame" /> 7 day streak</div>
        </div>
      </section>

      <section className="lfeat">
        <h2>Everything you need. Nothing you don’t.</h2>
        <div className="fgrid">
          {features.map(([ic, t, d]) => (
            <div key={t} className="card feat">
              <span className="fico"><Icon n={ic} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lcta card">
        <h2>Your future self will thank you.</h2>
        <p>Make your first note in under a minute.</p>
        <Link to={user ? '/app' : '/register'} className="btn big inv">{user ? 'Open app' : 'Create free account'} <Icon n="arrow" /></Link>
      </section>

      <footer className="lfoot"><Logo size={22} /> NoteSpace · Built with React, Express & MongoDB</footer>
    </div>
  );
}
