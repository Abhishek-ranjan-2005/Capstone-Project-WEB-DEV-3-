import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/api.js';
import { useToast } from '../components/Toast.jsx';
import { Icon } from '../components/Icon.jsx';
import { words, ago } from '../utils.js';

const empty = { title: '', content: '', folder: '', tags: '', isPinned: false };

export default function NoteEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(empty);
  const saved = useRef(JSON.stringify(empty)); // last saved snapshot, used to detect unsaved changes
  const [folders, setFolders] = useState([]);
  const [shareToken, setShareToken] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);

  const dirty = JSON.stringify(form) !== saved.current;

  useEffect(() => {
    setForm(empty);
    saved.current = JSON.stringify(empty);
    const load = async () => {
      try {
        const { folders } = await api('/folders');
        setFolders(folders);
        if (!isNew) {
          const { note } = await api(`/notes/${id}`);
          const f = { title: note.title, content: note.content, folder: note.folder || '', tags: note.tags.join(', '), isPinned: note.isPinned };
          setForm(f);
          saved.current = JSON.stringify(f);
          setShareToken(note.shareToken || '');
          setUpdatedAt(note.updatedAt);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isNew]);

  // warn before closing the tab with unsaved changes
  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const save = useCallback(async () => {
    if (!form.title.trim()) return setError('Please give your note a title');
    setError('');
    setSaving(true);
    const body = { ...form, folder: form.folder || null };
    try {
      if (isNew) {
        const { note } = await api('/notes', { method: 'POST', body });
        toast('Note created', note.title);
        saved.current = JSON.stringify(form);
        navigate(`/app/notes/${note._id}`, { replace: true });
      } else {
        const { note } = await api(`/notes/${id}`, { method: 'PUT', body });
        saved.current = JSON.stringify(form);
        setUpdatedAt(note.updatedAt);
        toast('Saved', note.title);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }, [form, id, isNew, navigate, toast]);

  // Ctrl/Cmd + S saves
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const trash = async () => {
    try {
      await api(`/notes/${id}`, { method: 'DELETE' });
      saved.current = JSON.stringify(form);
      toast('Moved to trash', form.title, 'warn');
      navigate('/app/notes');
    } catch (err) { setError(err.message); }
  };

  const startSharing = async () => {
    try {
      const data = await api(`/notes/${id}/share`, { method: 'POST' });
      setShareToken(data.shareToken);
      toast('Link created', 'Anyone with it can read this note.');
    } catch (err) { setError(err.message); }
  };

  const stopSharing = async () => {
    try {
      await api(`/notes/${id}/share`, { method: 'DELETE' });
      setShareToken('');
      toast('Sharing stopped', '', 'warn');
    } catch (err) { setError(err.message); }
  };

  const shareUrl = shareToken ? `${window.location.origin}/share/${shareToken}` : '';
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); toast('Link copied'); }
    catch { toast("Couldn't copy", 'Select the link and copy it manually.', 'warn'); }
  };

  if (loading) return <p className="muted">Loading note…</p>;

  const tagList = form.tags.split(',').map((t) => t.trim()).filter(Boolean);

  return (
    <div className="editor">
      <div className="ehead">
        <Link to="/app/notes" className="link">← All notes</Link>
        <span className="muted">
          {dirty ? 'Unsaved changes' : isNew ? 'New note' : updatedAt ? `Saved ${ago(updatedAt)}` : ''}
        </span>
      </div>

      {error && <p className="err" role="alert">{error}</p>}

      <div className="egrid">
        <div className="card paper">
          <input className="title-input" name="title" value={form.title} onChange={handleChange} placeholder="Untitled note" aria-label="Title" maxLength={120} autoFocus={isNew} />
          <textarea name="content" value={form.content} onChange={handleChange} placeholder="Start writing…" aria-label="Content" />
          <div className="efoot">
            <span className="count">{words(form.content)} words · {form.content.length} characters</span>
            <button className="btn brand-btn" onClick={save} disabled={saving || (!dirty && !isNew)}>
              {saving ? 'Saving…' : isNew ? 'Create note' : 'Save'} <kbd>Ctrl S</kbd>
            </button>
          </div>
        </div>

        <aside className="eside">
          <div className="card">
            <label>Folder
              <select className="in" name="folder" value={form.folder} onChange={handleChange}>
                <option value="">No folder</option>
                {folders.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
              </select>
            </label>
            <label>Tags <small className="muted">comma separated</small>
              <input className="in" name="tags" value={form.tags} onChange={handleChange} placeholder="react, exam, week-3" />
            </label>
            {tagList.length > 0 && <div className="tags">{tagList.map((t) => <span key={t} className="tag">#{t.toLowerCase()}</span>)}</div>}
            <label className="check">
              <input type="checkbox" name="isPinned" checked={form.isPinned} onChange={handleChange} /> <Icon n="pin" /> Pin this note
            </label>
          </div>

          {!isNew && (
            <div className="card">
              <h4><Icon n="share" /> Share</h4>
              {shareToken ? (
                <>
                  <p className="muted">Anyone with this link can read the note. They cannot edit it.</p>
                  <input className="in" readOnly value={shareUrl} aria-label="Share link" onFocus={(e) => e.target.select()} />
                  <div className="row2">
                    <button type="button" className="btn sm brand-btn" onClick={copyLink}><Icon n="copy" /> Copy</button>
                    <button type="button" className="btn sm danger" onClick={stopSharing}>Stop sharing</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="muted">Create a read-only link to send to anyone.</p>
                  <button type="button" className="btn sm brand-btn" onClick={startSharing}><Icon n="link" /> Create link</button>
                </>
              )}
            </div>
          )}

          {!isNew && (
            <button type="button" className="btn danger full" onClick={trash}><Icon n="trash" /> Move to trash</button>
          )}
        </aside>
      </div>
    </div>
  );
}
