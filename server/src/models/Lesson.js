const mongoose = require('mongoose');

const vocabularyItemSchema = new mongoose.Schema({
  word: { type: String, required: true },
  translation: {
    en: { type: String, default: '' },
    ru: { type: String, required: true },
    kg: { type: String, required: true },
  },
  phonetic: { type: String, default: '' },
  partOfSpeech: { type: String, default: 'noun' },
  example: { type: String, default: '' },
  audioUrl: { type: String, default: '' },
});

const lessonSchema = new mongoose.Schema(
  {
    title: {
      en: { type: String, required: true, trim: true },
      ru: { type: String, required: true, trim: true },
      kg: { type: String, required: true, trim: true },
    },
    content: {
      en: { type: String, required: true },
      ru: { type: String, required: true },
      kg: { type: String, required: true },
    },
    description: {
      en: { type: String, required: true },
      ru: { type: String, required: true },
      kg: { type: String, required: true },
    },
    level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1'], required: true },
    order: { type: Number, required: true },
    thumbnail: { type: String, default: '' },
    estimatedMinutes: { type: Number, default: 20 },
    vocabulary: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Word' }],
    grammar: {
      title: {
        en: { type: String, default: '' },
        ru: { type: String, default: '' },
        kg: { type: String, default: '' },
      },
      explanation: {
        en: { type: String, default: '' },
        ru: { type: String, default: '' },
        kg: { type: String, default: '' },
      },
      examples: [String],
      rules: {
        en: [String],
        ru: [String],
        kg: [String],
      },
    },
    exercises: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' }],
    tags: [String],
    isPublished: { type: Boolean, default: true },
    totalPoints: { type: Number, default: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lesson', lessonSchema);
