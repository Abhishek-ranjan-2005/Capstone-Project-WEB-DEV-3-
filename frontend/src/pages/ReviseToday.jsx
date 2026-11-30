import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api.js';
import NoteCard from '../components/NoteCard.jsx';
import { Icon } from '../components/Icon.jsx';
import { daysSince } from '../utils.js';

export default function ReviseToday() {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/notes/revise')
      .then(({ notes }) => setNotes(notes))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <h1>Revise today</h1>
        <p className="lead">Notes you haven’t opened for 7 days or more. Open one and it leaves this list.</p>
      </section>
      {error && <p className="err" role="alert">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : notes.length === 0 ? (
        <div className="card empty">
          <span className="bigico"><Icon n="check" /></span>
          <h3>You’re all caught up</h3>
          <p className="muted">Every note was opened in the last 7 days. Nice memory.</p>
          <Link to="/app/notes" className="btn brand-btn">Browse notes</Link>
        </div>
      ) : (
        <div className="grid">
          {notes.map((n) => (
            <NoteCard key={n._id} note={n}>
              <Link to={`/app/notes/${n._id}`} className="stale"><Icon n="clock" /> Not opened for {daysSince(n.lastOpenedAt)} days · Revise now</Link>
            </NoteCard>
          ))}
        </div>
      )}
    </>
  );
}
