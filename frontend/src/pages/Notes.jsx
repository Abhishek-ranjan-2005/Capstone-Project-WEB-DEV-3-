import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/api.js';
import { useToast } from '../components/Toast.jsx';
import NoteCard from '../components/NoteCard.jsx';
import FolderTree from '../components/FolderTree.jsx';
import { Icon } from '../components/Icon.jsx';

export default function Notes() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const tag = params.get('tag') || '';
  const folder = params.get('folder') || 'all'; // 'all' | 'none' | folderId

  const [input, setInput] = useState(q);
  const [notes, setNotes] = useState([]);
  const [folders, setFolders] = useState([]);
  const [tags, setTags] = useState([]);
  const [view, setView] = useState('grid');
  const [sort, setSort] = useState('recent');
  const [newFolder, setNewFolder] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const setParam = useCallback((key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'all') next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }, [params, setParams]);

  // keep the box in sync when the navbar search changes ?q=
  useEffect(() => setInput(q), [q]);

  // debounce typing into the URL
  useEffect(() => {
    if (input === q) return;
    const t = setTimeout(() => setParam('q', input.trim()), 250);
    return () => clearTimeout(t);
  }, [input]); // eslint-disable-line

  const loadSidebar = useCallback(async () => {
    try {
      const [f, t] = await Promise.all([api('/folders'), api('/notes/tags')]);
      setFolders(f.folders);
      setTags(t.tags);
    } catch (err) { setError(err.message); }
  }, []);
  useEffect(() => { loadSidebar(); }, [loadSidebar]);

  useEffect(() => {
    const p = new URLSearchParams();
    if (folder !== 'all') p.set('folder', folder);
    if (tag) p.set('tag', tag);
    if (q) p.set('q', q);
    setLoading(true);
    api(`/notes?${p}`)
      .then(({ notes }) => { setNotes(notes); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [folder, tag, q]);

  const sorted = useMemo(() => {
    if (q || sort === 'recent') return notes; // server already ranks (pinned first / text score)
    const copy = [...notes];
    if (sort === 'oldest') copy.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
    if (sort === 'az') copy.sort((a, b) => a.title.localeCompare(b.title));
    return copy;
  }, [notes, sort, q]);

  const addFolder = async (e) => {
    e.preventDefault();
    if (!newFolder.trim()) return;
    const parent = folder !== 'all' && folder !== 'none' ? folder : null;
    try {
      await api('/folders', { method: 'POST', body: { name: newFolder.trim(), parent } });
      setNewFolder('');
      loadSidebar();
      toast('Folder created', newFolder.trim());
    } catch (err) { toast("Couldn't create folder", err.message, 'warn'); }
  };

  const removeFolder = async (f) => {
    if (!window.confirm(`Delete folder "${f.name}"? Its notes move up one level.`)) return;
    try {
      await api(`/folders/${f._id}`, { method: 'DELETE' });
      if (folder === f._id) setParam('folder', 'all');
      loadSidebar();
      toast('Folder deleted', f.name, 'warn');
    } catch (err) { toast("Couldn't delete folder", err.message, 'warn'); }
  };

  const togglePin = async (n) => {
    try {
      const { note } = await api(`/notes/${n._id}`, { method: 'PUT', body: { isPinned: !n.isPinned } });
      setNotes((p) => p.map((x) => (x._id === n._id ? note : x)));
    } catch (err) { toast("Couldn't update", err.message, 'warn'); }
  };

  const trash = async (n) => {
    try {
      await api(`/notes/${n._id}`, { method: 'DELETE' });
      setNotes((p) => p.filter((x) => x._id !== n._id));
      loadSidebar();
      toast('Moved to trash', n.title, 'warn');
    } catch (err) { toast("Couldn't delete", err.message, 'warn'); }
  };

  const FolderBtn = ({ id, icon, label }) => (
    <button className={`frow fname all ${folder === id ? 'on' : ''}`} onClick={() => setParam('folder', id)}><Icon n={icon} /> {label}</button>
  );

  return (
    <div className="lib">
      <aside className="side">
        <FolderBtn id="all" icon="notes" label="All notes" />
        <FolderBtn id="none" icon="list" label="No folder" />

        <h4>Folders</h4>
        <FolderTree folders={folders} selected={folder} onSelect={(id) => setParam('folder', id)} onDelete={removeFolder} />
        <form className="inline" onSubmit={addFolder}>
          <input className="in" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder={folder !== 'all' && folder !== 'none' ? 'New subfolder' : 'New folder'} aria-label="New folder name" maxLength={60} />
          <button className="btn sm brand-btn" aria-label="Add folder"><Icon n="plus" /></button>
        </form>

        <h4>Tags</h4>
        <div className="tags">
          {tags.length === 0 && <small className="muted">Tags you add to notes appear here.</small>}
          {tags.map((t) => (
            <button key={t.tag} className={`chip ${tag === t.tag ? 'on' : ''}`} onClick={() => setParam('tag', tag === t.tag ? '' : t.tag)}>
              #{t.tag} <small>{t.count}</small>
            </button>
          ))}
        </div>
      </aside>

      <section className="content">
        <div className="bar">
          <div className="pill grow">
            <Icon n="search" />
            <input id="search" type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search titles and content" aria-label="Search notes" />
          </div>
          <select className="in sel" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort notes">
            <option value="recent">Recent</option>
            <option value="oldest">Oldest</option>
            <option value="az">A–Z</option>
          </select>
          <div className="vt">
            <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')} aria-label="Grid view"><Icon n="grid" /></button>
            <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')} aria-label="List view"><Icon n="list" /></button>
          </div>
          <Link to="/app/notes/new" className="btn brand-btn"><Icon n="plus" /> New note</Link>
        </div>

        {(q || tag) && (
          <p className="muted filters">
            Showing {q && <>results for “{q}” </>}{tag && <>tagged #{tag}</>}
            <button className="link" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
          </p>
        )}

        {error && <p className="err" role="alert">{error}</p>}
        {loading ? (
          <p className="muted">Loading notes…</p>
        ) : sorted.length === 0 ? (
          <div className="card empty">
            <h3>{q || tag ? 'No notes match' : 'Nothing here yet'}</h3>
            <p className="muted">{q || tag ? 'Try a different search or clear the filters.' : 'Start with a fresh page.'}</p>
            <Link to="/app/notes/new" className="btn brand-btn">Write a note</Link>
          </div>
        ) : (
          <div className={`grid ${view}`}>
            {sorted.map((n) => <NoteCard key={n._id} note={n} onPin={togglePin} onTrash={trash} />)}
          </div>
        )}
      </section>
    </div>
  );
}
