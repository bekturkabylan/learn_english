const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    type: {
      type: String,
      enum: ['multiple-choice', 'fill-blank', 'flashcard'],
      required: true,
    },
    question: {
      en: { type: String, required: true },
      ru: { type: String, required: true },
      kg: { type: String, required: true },
    },
    // For multiple-choice
    options: [{ type: String }],
    // The correct answer (usually in English for typing, or index for MCQs, but keeping it simple)
    answer: { type: String, required: true },
    hint: {
      en: { type: String, default: '' },
      ru: { type: String, default: '' },
      kg: { type: String, default: '' },
    },
    explanation: {
      en: { type: String, default: '' },
      ru: { type: String, default: '' },
      kg: { type: String, default: '' },
    },
    points: { type: Number, default: 10 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exercise', exerciseSchema);
