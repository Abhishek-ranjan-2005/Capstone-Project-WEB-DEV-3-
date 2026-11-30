import { useEffect, useState } from 'react';
import { api } from '../api/api.js';
import { useToast } from '../components/Toast.jsx';
import NoteCard from '../components/NoteCard.jsx';
import { Icon } from '../components/Icon.jsx';

export default function Trash() {
  const toast = useToast();
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/notes/trash')
      .then(({ notes }) => setNotes(notes))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const restore = async (n) => {
    try {
      await api(`/notes/${n._id}/restore`, { method: 'PATCH' });
      setNotes((p) => p.filter((x) => x._id !== n._id));
      toast('Note restored', n.title);
    } catch (err) { toast("Couldn't restore", err.message, 'warn'); }
  };

  const removeForever = async (n) => {
    if (!window.confirm('Delete this note permanently? This cannot be undone.')) return;
    try {
      await api(`/notes/${n._id}/permanent`, { method: 'DELETE' });
      setNotes((p) => p.filter((x) => x._id !== n._id));
      toast('Deleted forever', n.title, 'warn');
    } catch (err) { toast("Couldn't delete", err.message, 'warn'); }
  };

  return (
    <>
      <section className="hero">
        <h1>Trash</h1>
        <p className="lead">Deleted notes wait here until you remove them for good.</p>
      </section>
      {error && <p className="err" role="alert">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : notes.length === 0 ? (
        <div className="card empty"><span className="bigico"><Icon n="trash" /></span><h3>Trash is empty</h3><p className="muted">Nothing to see here.</p></div>
      ) : (
        <div className="grid">
          {notes.map((n) => (
            <NoteCard key={n._id} note={n}>
              <div className="row2">
                <button className="btn sm brand-btn" onClick={() => restore(n)}><Icon n="restore" /> Restore</button>
                <button className="btn sm danger" onClick={() => removeForever(n)}>Delete forever</button>
              </div>
            </NoteCard>
          ))}
        </div>
      )}
    </>
  );
}
