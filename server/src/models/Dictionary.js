const mongoose = require('mongoose');

const dictionarySchema = new mongoose.Schema(
  {
    word: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phonetic: { type: String, default: '' },
    partOfSpeech: { type: String, default: 'noun' },
    level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'all'], default: 'all' },
    definitions: [
      {
        meaning: {
          en: { type: String, required: true },
          ru: { type: String, required: true },
          kg: { type: String, required: true },
        },
        examples: [String],
      },
    ],
    synonyms: [String],
    antonyms: [String],
    audioUrl: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

dictionarySchema.index({ word: 'text' });

module.exports = mongoose.model('Dictionary', dictionarySchema);
