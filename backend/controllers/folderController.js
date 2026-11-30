const Folder = require('../models/Folder');
const Note = require('../models/Note');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const ensureOwnParent = async (parent, userId) => {
  if (!parent) return null;
  const found = await Folder.findOne({ _id: parent, owner: userId });
  if (!found) throw new AppError('Parent folder not found', 404);
  return found._id;
};

// GET /api/folders
exports.getFolders = asyncHandler(async (req, res) => {
  const folders = await Folder.find({ owner: req.user._id }).sort('name');
  res.json({ folders });
});

// POST /api/folders
exports.createFolder = asyncHandler(async (req, res) => {
  const parent = await ensureOwnParent(req.body.parent, req.user._id);
  const folder = await Folder.create({ name: req.body.name, parent, owner: req.user._id });
  res.status(201).json({ folder });
});

// PUT /api/folders/:id   (rename and/or move)
exports.updateFolder = asyncHandler(async (req, res) => {
  const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id });
  if (!folder) throw new AppError('Folder not found', 404);

  if (req.body.name !== undefined) folder.name = req.body.name;
  if (req.body.parent !== undefined) {
    if (String(req.body.parent) === String(folder._id)) throw new AppError('A folder cannot be its own parent', 400);
    folder.parent = await ensureOwnParent(req.body.parent, req.user._id);
  }
  await folder.save();
  res.json({ folder });
});

// DELETE /api/folders/:id  (children and notes move up one level)
exports.deleteFolder = asyncHandler(async (req, res) => {
  const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id });
  if (!folder) throw new AppError('Folder not found', 404);

  await Folder.updateMany({ parent: folder._id }, { parent: folder.parent });
  await Note.updateMany({ folder: folder._id }, { folder: folder.parent });
  await folder.deleteOne();
  res.json({ message: 'Folder deleted' });
});
