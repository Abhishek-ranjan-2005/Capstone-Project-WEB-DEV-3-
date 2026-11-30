const User = require('../models/User');
const Note = require('../models/Note');
const Folder = require('../models/Folder');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/users
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-refreshToken').sort('-createdAt');
  res.json({ users });
});

// DELETE /api/admin/users/:id  (also removes the user's notes and folders)
exports.deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) throw new AppError('Admins cannot delete themselves', 400);
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  await Note.deleteMany({ owner: user._id });
  await Folder.deleteMany({ owner: user._id });
  await user.deleteOne();
  res.json({ message: 'User and their data deleted' });
});

// GET /api/admin/stats  -> aggregation pipeline with $group + $lookup
exports.getStats = asyncHandler(async (req, res) => {
  const perUser = await Note.aggregate([
    { $group: { _id: '$owner', totalNotes: { $sum: 1 }, trashed: { $sum: { $cond: ['$isDeleted', 1, 0] } }, shared: { $sum: { $cond: [{ $ifNull: ['$shareToken', false] }, 1, 0] } } } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    { $project: { _id: 0, userId: '$user._id', name: '$user.name', email: '$user.email', totalNotes: 1, trashed: 1, shared: 1 } },
    { $sort: { totalNotes: -1 } },
  ]);

  const [users, notes, folders] = await Promise.all([User.countDocuments(), Note.countDocuments(), Folder.countDocuments()]);
  res.json({ totals: { users, notes, folders }, perUser });
});
