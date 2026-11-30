import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/api.js';
import { Icon, Logo } from '../components/Icon.jsx';

export default function SharedNote() {
  const { token } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/share/${token}`, { auth: false })
      .then(({ note }) => setNote(note))
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <div className="shared">
      <header className="lnav">
        <Link to="/" className="brand"><Logo /> NoteSpace</Link>
        <span className="muted"><Icon n="eye" /> Read-only shared note</span>
      </header>
      <div className="sharedbody">
        {error && <p className="err" role="alert">{error}</p>}
        {!note && !error && <p className="muted">Loading…</p>}
        {note && (
          <article className="card paper readonly">
            <h1>{note.title}</h1>
            <p className="muted">By {note.author} · Updated {new Date(note.updatedAt).toLocaleDateString()}</p>
            <div className="tags">{note.tags.map((t) => <span key={t} className="tag">#{t}</span>)}</div>
            <div className="note-body">{note.content}</div>
          </article>
        )}
        <div className="card sharecta">
          <h3>Want your own notes that remind you to revise?</h3>
          <Link to="/register" className="btn brand-btn">Try NoteSpace free <Icon n="arrow" /></Link>
        </div>
      </div>
    </div>
  );
}
