const Dictionary = require('../models/Dictionary');

// GET /api/dictionary
const getWords = async (req, res) => {
  try {
    const { search, level, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (level) filter.level = level;
    if (search) filter.$text = { $search: search };

    const words = await Dictionary.find(filter)
      .sort({ word: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Dictionary.countDocuments(filter);
    res.json({ words, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dictionary/:word
const getWord = async (req, res) => {
  try {
    const word = await Dictionary.findOne({ word: req.params.word.toLowerCase() });
    if (!word) return res.status(404).json({ message: 'Word not found' });
    res.json(word);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getWords, getWord };
