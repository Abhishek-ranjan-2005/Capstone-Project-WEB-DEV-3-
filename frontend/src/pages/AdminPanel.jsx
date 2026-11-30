import { useEffect, useState } from 'react';
import { api } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { Icon } from '../components/Icon.jsx';

export default function AdminPanel() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [u, s] = await Promise.all([api('/admin/users'), api('/admin/stats')]);
      setUsers(u.users);
      setStats(s);
    } catch (err) { setError(err.message); }
  };
  useEffect(() => { load(); }, []);

  const removeUser = async (u) => {
    if (!window.confirm(`Delete ${u.name} and all of their notes?`)) return;
    try {
      await api(`/admin/users/${u._id}`, { method: 'DELETE' });
      toast('User deleted', u.name, 'warn');
      load();
    } catch (err) { toast("Couldn't delete", err.message, 'warn'); }
  };

  const max = Math.max(1, ...(stats?.perUser.map((r) => r.totalNotes) || [1]));

  return (
    <>
      <section className="hero"><h1>Admin</h1><p className="lead">Everyone on NoteSpace at a glance.</p></section>
      {error && <p className="err" role="alert">{error}</p>}

      {stats && (
        <div className="stats">
          <div className="card stat brandcard"><Icon n="users" /><b>{stats.totals.users}</b>Users</div>
          <div className="card stat"><Icon n="notes" /><b>{stats.totals.notes}</b>Notes</div>
          <div className="card stat"><Icon n="folder" /><b>{stats.totals.folders}</b>Folders</div>
        </div>
      )}

      <h2 className="sec">Notes per user</h2>
      <div className="card tablecard">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Notes</th><th>In trash</th><th>Shared</th></tr></thead>
            <tbody>
              {stats?.perUser.map((r) => (
                <tr key={r.userId}>
                  <td>{r.name}</td><td>{r.email}</td>
                  <td><span className="barcell"><i style={{ width: `${(r.totalNotes / max) * 100}%` }} />{r.totalNotes}</span></td>
                  <td>{r.trashed}</td><td>{r.shared}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h2 className="sec">All users</h2>
      <div className="card tablecard">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td>
                  <td><span className={`role ${u.role}`}>{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>{u._id !== me._id && <button className="btn sm danger" onClick={() => removeUser(u)}>Delete</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
