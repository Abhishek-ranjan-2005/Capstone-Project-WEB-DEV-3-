import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import NoteCard from '../components/NoteCard.jsx';
import { Icon } from '../components/Icon.jsx';
import { ago, noteColor, greeting, streakOf, heatCells } from '../utils.js';

export default function Home() {
  const { user } = useAuth();
  const toast = useToast();
  const [notes, setNotes] = useState([]);
  const [revise, setRevise] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quick, setQuick] = useState({ title: '', content: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api('/notes'), api('/notes/revise'), api('/folders')])
      .then(([n, r, f]) => { setNotes(n.notes); setRevise(r.notes); setFolders(f.folders); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const cells = useMemo(() => heatCells(notes), [notes]);
  const streak = useMemo(() => streakOf(notes), [notes]);
  const pinned = notes.filter((n) => n.isPinned);
  const recent = [...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);
  const level = (c) => (c >= 4 ? 'l4' : c === 3 ? 'l3' : c === 2 ? 'l2' : c === 1 ? 'l1' : '');

  const capture = async (e) => {
    e.preventDefault();
    const content = quick.content.trim();
    const title = quick.title.trim() || content.split('\n')[0].slice(0, 60);
    if (!title) return;
    setBusy(true);
    try {
      const { note } = await api('/notes', { method: 'POST', body: { title, content } });
      setNotes([note, ...notes]);
      setQuick({ title: '', content: '' });
      toast('Note saved', note.title);
    } catch (err) {
      toast("Couldn't save", err.message, 'warn');
    } finally {
      setBusy(false);
    }
  };

  const stats = [
    ['Notes', notes.length, 'notes', 'brandcard'],
    ['Pinned', pinned.length, 'pin', ''],
    ['Folders', folders.length, 'folder', ''],
    ['To revise', revise.length, 'clock', 'warmcard'],
  ];

  return (
    <>
      <section className="hero">
        <h1>{greeting()}, {user.name.split(' ')[0]}.</h1>
        <p className="lead">{streak > 0 ? `You’re on a ${streak}-day writing streak. Keep it going.` : 'A fresh page is waiting. What’s on your mind?'}</p>
      </section>

      {error && <p className="err" role="alert">{error}</p>}

      {revise.length > 0 && (
        <Link to="/app/revise" className="promo">
          <Icon n="clock" /> <span><b>{revise.length}</b> {revise.length === 1 ? 'note is' : 'notes are'} waiting for a revision</span> <Icon n="arrow" />
        </Link>
      )}

      <div className="stats">
        {stats.map(([label, value, ic, cls]) => (
          <div key={label} className={`card stat ${cls}`}>
            <Icon n={ic} />
            <b>{loading ? '–' : value}</b>
            {label}
          </div>
        ))}
      </div>

      <div className="two">
        <form className="card cap" onSubmit={capture}>
          <h3>Quick capture</h3>
          <input className="in" placeholder="Title (optional)" value={quick.title} onChange={(e) => setQuick({ ...quick, title: e.target.value })} maxLength={120} aria-label="Quick note title" />
          <textarea className="in" rows={4} placeholder="Jot something down…" value={quick.content} onChange={(e) => setQuick({ ...quick, content: e.target.value })} aria-label="Quick note content" />
          <button className="btn brand-btn" disabled={busy || (!quick.title.trim() && !quick.content.trim())}>{busy ? 'Saving…' : 'Save note'}</button>
        </form>

        <div className="card">
          <h3>Your activity <span className="streak"><Icon n="flame" /> {streak} day{streak === 1 ? '' : 's'}</span></h3>
          <p className="muted">Last 16 weeks of writing</p>
          <div className="heat" aria-label="Activity calendar">
            {cells.map((c) => <i key={c.key} className={c.pad ? 'pad' : level(c.count)} title={c.pad ? '' : `${c.key}: ${c.count} note${c.count === 1 ? '' : 's'}`} />)}
          </div>
        </div>
      </div>

      {pinned.length > 0 && (
        <>
          <h2 className="sec">Pinned</h2>
          <div className="grid">{pinned.slice(0, 3).map((n) => <NoteCard key={n._id} note={n} />)}</div>
        </>
      )}

      <div className="sechead">
        <h2 className="sec">Recently edited</h2>
        <Link to="/app/notes" className="link">View all <Icon n="arrow" /></Link>
      </div>
      {loading ? (
        <p className="muted">Loading notes…</p>
      ) : recent.length === 0 ? (
        <div className="card empty">
          <h3>No notes yet</h3>
          <p className="muted">Use quick capture above or start a full page.</p>
          <Link to="/app/notes/new" className="btn brand-btn">Write your first note</Link>
        </div>
      ) : (
        <div className="rec">
          {recent.map((n) => (
            <Link key={n._id} to={`/app/notes/${n._id}`} className={`card row ${noteColor(n._id)}`}>
              <strong>{n.title}</strong>
              <span className="muted">{n.tags.map((t) => `#${t}`).join(' ')}</span>
              <small>{ago(n.updatedAt)}</small>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
