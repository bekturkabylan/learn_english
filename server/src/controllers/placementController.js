const User = require('../models/User');

// 10 questions: easy → hard, beginner-friendly
const placementQuestions = [
  // ─── EASY VOCABULARY (1-3) ─────────────────────────────────────────────
  { id: 1, question: { en: 'What is this? 🐱', ru: 'Что это? 🐱', kg: 'Бул эмне? 🐱' }, options: ['dog', 'cat', 'bird', 'fish'], answer: 'cat' },
  { id: 2, question: { en: 'What color is the sky?', ru: 'Какого цвета небо?', kg: 'Асман кандай түстө?' }, options: ['red', 'green', 'blue', 'yellow'], answer: 'blue' },
  { id: 3, question: { en: 'How do you say "привет" in English?', ru: 'Как сказать "привет" по-английски?', kg: '"Салам" англисче кантип айтылат?' }, options: ['Goodbye', 'Hello', 'Sorry', 'Thank you'], answer: 'Hello' },

  // ─── BASIC GRAMMAR (4-7) ───────────────────────────────────────────────
  { id: 4, question: { en: 'I ___ a student.', ru: 'I ___ a student.', kg: 'I ___ a student.' }, options: ['am', 'is', 'are', 'be'], answer: 'am' },
  { id: 5, question: { en: 'She ___ to school every day.', ru: 'She ___ to school every day.', kg: 'She ___ to school every day.' }, options: ['go', 'goes', 'going', 'gone'], answer: 'goes' },
  { id: 6, question: { en: 'This is ___ apple.', ru: 'This is ___ apple.', kg: 'This is ___ apple.' }, options: ['a', 'an', 'the', '-'], answer: 'an' },
  { id: 7, question: { en: 'They ___ playing football now.', ru: 'They ___ playing football now.', kg: 'They ___ playing football now.' }, options: ['is', 'am', 'are', 'was'], answer: 'are' },

  // ─── SENTENCE UNDERSTANDING (8-10) ────────────────────────────────────
  { id: 8, question: { en: '"I have been living here since 2010." What does "since" mean?', ru: '"I have been living here since 2010." Что значит "since"?', kg: '"I have been living here since 2010." "since" эмне дегенди билдирет?' }, options: ['for a period', 'from a point in time', 'until now', 'before'], answer: 'from a point in time' },
  { id: 9, question: { en: 'If it rains tomorrow, I ___ stay at home.', ru: 'If it rains tomorrow, I ___ stay at home.', kg: 'If it rains tomorrow, I ___ stay at home.' }, options: ['will', 'would', 'had', 'am'], answer: 'will' },
  { id: 10, question: { en: 'The book ___ by millions of people every year.', ru: 'The book ___ by millions of people every year.', kg: 'The book ___ by millions of people every year.' }, options: ['reads', 'is read', 'reading', 'read'], answer: 'is read' },
];

function calculateLevel(score) {
  if (score >= 9) return 'B2';
  if (score >= 7) return 'B1';
  if (score >= 5) return 'A2';
  return 'A1';
}

// GET /api/placement-test/questions
const getQuestions = (req, res) => {
  const sanitized = placementQuestions.map(({ id, question, options }) => ({
    id,
    question,
    options,
  }));
  res.json(sanitized);
};

// POST /api/placement-test/submit
const submitTest = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers are required' });
    }

    let correctCount = 0;
    const results = answers.map((ans) => {
      const q = placementQuestions.find((q) => q.id === ans.id);
      if (!q) return { id: ans.id, isCorrect: false };
      const isCorrect = ans.userAnswer?.trim().toLowerCase() === q.answer.toLowerCase();
      if (isCorrect) correctCount++;
      return { id: ans.id, isCorrect };
    });

    const level = calculateLevel(correctCount);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { level, placementTestCompleted: true },
      { new: true }
    ).select('-password');

    res.json({
      score: correctCount,
      total: placementQuestions.length,
      level,
      results,
      user,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getQuestions, submitTest };
