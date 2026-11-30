const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    content: { type: String, default: '', maxlength: 50000 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
    tags: { type: [String], default: [] },
    isPinned: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false }, // trash
    deletedAt: { type: Date, default: null },
    lastOpenedAt: { type: Date, default: Date.now }, // powers the "Revise today" list
    shareToken: { type: String, unique: true, sparse: true }, // read-only share link
  },
  { timestamps: true }
);

// Text index for search by title and content (title weighted higher)
noteSchema.index({ title: 'text', content: 'text' }, { weights: { title: 5, content: 1 } });
noteSchema.index({ owner: 1, isDeleted: 1, updatedAt: -1 });
noteSchema.index({ owner: 1, isDeleted: 1, lastOpenedAt: 1 });

module.exports = mongoose.model('Note', noteSchema);
