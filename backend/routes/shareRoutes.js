const router = require('express').Router();
const { getSharedNote } = require('../controllers/shareController');

router.get('/:token', getSharedNote); // public

module.exports = router;
