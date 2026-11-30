const crypto = require('crypto');
const Note = require('../models/Note');
const Folder = require('../models/Folder');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const cleanTags = (tags) => {
  const arr = Array.isArray(tags) ? tags : String(tags || '').split(',');
  return [...new Set(arr.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
};

const ensureOwnFolder = async (folder, userId) => {
  if (!folder) return null;
  const found = await Folder.findOne({ _id: folder, owner: userId });
  if (!found) throw new AppError('Folder not found', 404);
  return found._id;
};

const findOwnNote = async (id, userId, extra = {}) => {
  const note = await Note.findOne({ _id: id, owner: userId, ...extra });
  if (!note) throw new AppError('Note not found', 404);
  return note;
};

// GET /api/notes?folder=&tag=&q=&pinned=
exports.getNotes = asyncHandler(async (req, res) => {
  const { folder, tag, q, pinned } = req.query;
  const filter = { owner: req.user._id, isDeleted: false };

  if (folder === 'none') filter.folder = null;
  else if (folder) filter.folder = folder;
  if (tag) filter.tags = tag.toLowerCase();
  if (pinned === 'true') filter.isPinned = true;

  let query;
  if (q && q.trim()) {
    // full text search on title + content using the text index
    filter.$text = { $search: q.trim() };
    query = Note.find(filter, { score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } });
  } else {
    query = Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });
  }

  const notes = await query;
  res.json({ notes });
});

// POST /api/notes
exports.createNote = asyncHandler(async (req, res) => {
  const { title, content, folder, tags, isPinned } = req.body;
  const note = await Note.create({
    title,
    content,
    tags: cleanTags(tags),
    isPinned: !!isPinned,
    folder: await ensureOwnFolder(folder, req.user._id),
    owner: req.user._id,
  });
  res.status(201).json({ note });
});

// GET /api/notes/trash
exports.getTrash = asyncHandler(async (req, res) => {
  const notes = await Note.find({ owner: req.user._id, isDeleted: true }).sort('-deletedAt');
  res.json({ notes });
});

// GET /api/notes/revise?days=7  -> unique twist: notes not opened for 7 days
exports.getReviseToday = asyncHandler(async (req, res) => {
  const days = Number(req.query.days) || 7;
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const notes = await Note.find({
    owner: req.user._id,
    isDeleted: false,
    lastOpenedAt: { $lt: cutoff },
  }).sort('lastOpenedAt');
  res.json({ notes, days });
});

// GET /api/notes/tags  -> aggregation pipeline: notes per tag
exports.getTagStats = asyncHandler(async (req, res) => {
  const tags = await Note.aggregate([
    { $match: { owner: req.user._id, isDeleted: false } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, tag: '$_id', count: 1 } },
  ]);
  res.json({ tags });
});

// GET /api/notes/:id  (opening a note resets its revise timer)
exports.getNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, isDeleted: false },
    { lastOpenedAt: new Date() },
    { new: true, timestamps: false }
  );
  if (!note) throw new AppError('Note not found', 404);
  res.json({ note });
});

// PUT /api/notes/:id
exports.updateNote = asyncHandler(async (req, res) => {
  const note = await findOwnNote(req.params.id, req.user._id, { isDeleted: false });
  const { title, content, folder, tags, isPinned } = req.body;

  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  if (tags !== undefined) note.tags = cleanTags(tags);
  if (isPinned !== undefined) note.isPinned = !!isPinned;
  if (folder !== undefined) note.folder = await ensureOwnFolder(folder, req.user._id);
  note.lastOpenedAt = new Date();

  await note.save();
  res.json({ note });
});

// DELETE /api/notes/:id  -> move to trash (soft delete) and stop sharing
exports.trashNote = asyncHandler(async (req, res) => {
  const note = await findOwnNote(req.params.id, req.user._id, { isDeleted: false });
  note.isDeleted = true;
  note.deletedAt = new Date();
  note.shareToken = undefined;
  await note.save();
  res.json({ message: 'Moved to trash' });
});

// PATCH /api/notes/:id/restore
exports.restoreNote = asyncHandler(async (req, res) => {
  const note = await findOwnNote(req.params.id, req.user._id, { isDeleted: true });
  note.isDeleted = false;
  note.deletedAt = null;
  note.lastOpenedAt = new Date();
  await note.save();
  res.json({ note });
});

// DELETE /api/notes/:id/permanent
exports.deleteForever = asyncHandler(async (req, res) => {
  const note = await findOwnNote(req.params.id, req.user._id, { isDeleted: true });
  await note.deleteOne();
  res.json({ message: 'Note deleted permanently' });
});

// POST /api/notes/:id/share  -> read-only link token generated with crypto
exports.shareNote = asyncHandler(async (req, res) => {
  const note = await findOwnNote(req.params.id, req.user._id, { isDeleted: false });
  if (!note.shareToken) note.shareToken = crypto.randomBytes(24).toString('hex');
  await note.save();
  const base = process.env.CLIENT_URL || 'http://localhost:5173';
  res.json({ shareToken: note.shareToken, url: `${base}/share/${note.shareToken}` });
});

// DELETE /api/notes/:id/share
exports.unshareNote = asyncHandler(async (req, res) => {
  const note = await findOwnNote(req.params.id, req.user._id, { isDeleted: false });
  note.shareToken = undefined;
  await note.save();
  res.json({ message: 'Sharing stopped' });
});
