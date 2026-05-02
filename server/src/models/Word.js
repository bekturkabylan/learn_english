const mongoose = require('mongoose');

const wordSchema = new mongoose.Schema(
  {
    word: {
      en: { type: String, required: true, trim: true },
      ru: { type: String, required: true, trim: true },
      kg: { type: String, required: true, trim: true },
    },
    example: {
      en: { type: String, default: '' },
      ru: { type: String, default: '' },
      kg: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Word', wordSchema);
