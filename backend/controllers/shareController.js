const Note = require('../models/Note');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/share/:token  (public, read-only)
exports.getSharedNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ shareToken: req.params.token, isDeleted: false }).populate('owner', 'name');
  if (!note) throw new AppError('This link is invalid or sharing has been turned off', 404);

  res.json({
    note: {
      title: note.title,
      content: note.content,
      tags: note.tags,
      updatedAt: note.updatedAt,
      author: note.owner.name,
    },
  });
});
