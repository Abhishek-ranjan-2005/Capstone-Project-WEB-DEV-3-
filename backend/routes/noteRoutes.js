const router = require('express').Router();
const c = require('../controllers/noteController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(c.getNotes).post(c.createNote);

// fixed paths must come before /:id
router.get('/trash', c.getTrash);
router.get('/revise', c.getReviseToday);
router.get('/tags', c.getTagStats);

router.route('/:id').get(c.getNote).put(c.updateNote).delete(c.trashNote);
router.patch('/:id/restore', c.restoreNote);
router.delete('/:id/permanent', c.deleteForever);
router.route('/:id/share').post(c.shareNote).delete(c.unshareNote);

module.exports = router;
