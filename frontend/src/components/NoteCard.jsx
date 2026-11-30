import { Link } from 'react-router-dom';
import { Icon } from './Icon.jsx';
import { ago, noteColor } from '../utils.js';

export default function NoteCard({ note, onPin, onTrash, children }) {
  const snippet = note.content.length > 150 ? `${note.content.slice(0, 150)}…` : note.content;
  return (
    <article className={`note ${noteColor(note._id)}`}>
      <Link to={`/app/notes/${note._id}`} className="note-main">
        <div className="nh">
          <h3>{note.title}</h3>
          {note.isPinned && <span className="pinned" title="Pinned"><Icon n="pin" /></span>}
        </div>
        <p>{snippet || 'No content yet'}</p>
      </Link>
      <div className="tags">
        {note.tags.slice(0, 4).map((t) => <span key={t} className="tag">#{t}</span>)}
      </div>
      <div className="nfoot">
        <small>{ago(note.updatedAt)}{note.shareToken ? ' · shared' : ''}</small>
        <div className="acts">
          {onPin && (
            <button className={`ib ${note.isPinned ? 'on' : ''}`} onClick={() => onPin(note)} title={note.isPinned ? 'Unpin' : 'Pin'} aria-label="Toggle pin"><Icon n="pin" /></button>
          )}
          {onTrash && <button className="ib" onClick={() => onTrash(note)} title="Move to trash" aria-label="Move to trash"><Icon n="trash" /></button>}
        </div>
      </div>
      {children}
    </article>
  );
}
