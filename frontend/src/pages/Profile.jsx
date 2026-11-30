import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { Avatar, Icon } from '../components/Icon.jsx';
import { downloadJSON, streakOf } from '../utils.js';

const KEYS = [['N', 'New note'], ['/', 'Search'], ['Ctrl S', 'Save note']];

export default function Profile() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [trashed, setTrashed] = useState(0);

  useEffect(() => {
    Promise.all([api('/notes'), api('/notes/trash')])
      .then(([n, t]) => { setNotes(n.notes); setTrashed(t.notes.length); })
      .catch(() => {});
  }, []);

  const exportNotes = () => {
    downloadJSON('notespace-notes.json', notes.map(({ title, content, tags, isPinned, createdAt, updatedAt }) => ({ title, content, tags, isPinned, createdAt, updatedAt })));
    toast('Export ready', `${notes.length} notes downloaded.`);
  };

  const handleLogout = async () => {
    await logout();
    toast('Logged out', 'See you soon!');
    navigate('/');
  };

  return (
    <>
      <section className="hero"><h1>Your profile</h1></section>
      <div className="prof">
        <div className="card pc">
          <Avatar name={user.name} size={96} />
          <h2>{user.name}</h2>
          <p className="muted">{user.email}</p>
          <span className={`role ${user.role}`}>{user.role}</span>
          <button className="btn danger full" onClick={handleLogout}><Icon n="out" /> Log out</button>
        </div>

        <div className="pr">
          <div className="stats">
            <div className="card stat brandcard"><Icon n="notes" /><b>{notes.length}</b>Notes</div>
            <div className="card stat"><Icon n="flame" /><b>{streakOf(notes)}</b>Day streak</div>
            <div className="card stat"><Icon n="trash" /><b>{trashed}</b>In trash</div>
          </div>

          <div className="card">
            <h3>Your data</h3>
            <p className="muted">Download all your active notes as a JSON file.</p>
            <button className="btn" onClick={exportNotes} disabled={!notes.length}><Icon n="dl" /> Export notes</button>
          </div>

          <div className="card">
            <h3>Keyboard shortcuts</h3>
            {KEYS.map(([k, d]) => <div key={k} className="pref"><span>{d}</span><kbd>{k}</kbd></div>)}
          </div>
        </div>
      </div>
    </>
  );
}
