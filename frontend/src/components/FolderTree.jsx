import { Icon } from './Icon.jsx';

// Renders nested folders recursively using the parent reference
export default function FolderTree({ folders, parent = null, depth = 0, selected, onSelect, onDelete }) {
  const children = folders.filter((f) => (f.parent || null) === parent);
  return children.map((f) => (
    <div key={f._id}>
      <div className={`frow ${selected === f._id ? 'on' : ''}`} style={{ paddingLeft: 10 + depth * 16 }}>
        <button className="fname" onClick={() => onSelect(f._id)}><Icon n="folder" /> {f.name}</button>
        <button className="ib" title="Delete folder" aria-label={`Delete folder ${f.name}`} onClick={() => onDelete(f)}><Icon n="x" /></button>
      </div>
      <FolderTree folders={folders} parent={f._id} depth={depth + 1} selected={selected} onSelect={onSelect} onDelete={onDelete} />
    </div>
  ));
}
