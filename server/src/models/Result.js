const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' },
  userAnswer: String,
  isCorrect: Boolean,
  pointsEarned: { type: Number, default: 0 },
});

const resultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    pointsEarned: { type: Number, default: 0 },
    answers: [answerSchema],
    completedAt: { type: Date, default: Date.now },
    timeSpentSeconds: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// One result per user per lesson (upsert strategy)
resultSchema.index({ userId: 1, lessonId: 1 });

module.exports = mongoose.model('Result', resultSchema);
