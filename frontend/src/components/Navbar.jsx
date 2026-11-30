import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from './Toast.jsx';
import { api } from '../api/api.js';
import { Icon, Avatar, Logo } from './Icon.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [due, setDue] = useState(0);
  const menuRef = useRef(null);

  // badge on "Revise" = notes not opened for 7 days
  useEffect(() => {
    api('/notes/revise').then(({ notes }) => setDue(notes.length)).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (e) => {
    e.preventDefault();
    navigate(`/app/notes${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  const handleLogout = async () => {
    await logout();
    toast('Logged out', 'See you soon!', 'ok');
    navigate('/');
  };

  return (
    <header className="nbar">
      <Link to="/app" className="brand"><Logo /> NoteSpace</Link>

      <form className="pill" onSubmit={search} role="search">
        <Icon n="search" />
        <input id="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes…  ( / )" aria-label="Search notes" />
      </form>

      <nav className="links" aria-label="Main">
        <NavLink to="/app" end className="tl"><Icon n="home" /> Home</NavLink>
        <NavLink to="/app/notes" className="tl"><Icon n="notes" /> Notes</NavLink>
        <NavLink to="/app/revise" className="tl"><Icon n="clock" /> Revise {due > 0 && <span className="badge">{due}</span>}</NavLink>
        <NavLink to="/app/trash" className="tl"><Icon n="trash" /> Trash</NavLink>
        {user.role === 'admin' && <NavLink to="/app/admin" className="tl"><Icon n="shield" /> Admin</NavLink>}
      </nav>

      <Link to="/app/notes/new" className="btn brand-btn"><Icon n="plus" /> New</Link>

      <div className="menuwrap" ref={menuRef}>
        <button className="avbtn" onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}>
          <Avatar name={user.name} size={38} />
        </button>
        {menu && (
          <div className="card drop" role="menu">
            <div className="who">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
              {user.role === 'admin' && <span className="role">admin</span>}
            </div>
            <Link to="/app/profile" className="mi" role="menuitem" onClick={() => setMenu(false)}><Icon n="user" /> Profile</Link>
            <button className="mi" role="menuitem" onClick={handleLogout}><Icon n="out" /> Log out</button>
          </div>
        )}
      </div>
    </header>
  );
}
