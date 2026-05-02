const express = require('express');
const router = express.Router();
const { getWords, getWord } = require('../controllers/dictionaryController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getWords);
router.get('/:word', auth, getWord);

module.exports = router;
