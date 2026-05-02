require('dotenv').config();
const mongoose = require('mongoose');
const Lesson = require('../models/Lesson');
const Exercise = require('../models/Exercise');
const Dictionary = require('../models/Dictionary');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Lesson.deleteMany({});
    await Exercise.deleteMany({});
    await Dictionary.deleteMany({});
    console.log('Cleared existing data');

    // ─── LESSONS ────────────────────────────────────────────────────────────────
    const lessonsData = [
      {
        title: { en: 'Greetings & Introductions', ru: 'Приветствия и знакомства', kg: 'Саламдашуу жана таанышуу' },
        description: { en: 'Learn how to greet people and introduce yourself in English.', ru: 'Узнайте, как здороваться и представляться на английском.', kg: 'Англисче саламдашууну жана өзүңүздү тааныштырууну үйрөнүңүз.' },
        level: 'A1', order: 1, estimatedMinutes: 15, totalPoints: 100,
        tags: ['greetings', 'basics'],
        vocabulary: [
          { word: 'hello', translation: { en: 'hello', ru: 'привет', kg: 'салам' }, phonetic: '/həˈloʊ/', partOfSpeech: 'interjection', example: 'Hello! How are you?' },
          { word: 'goodbye', translation: { en: 'goodbye', ru: 'до свидания', kg: 'кош бол' }, phonetic: '/ˌɡʊdˈbaɪ/', partOfSpeech: 'interjection', example: 'Goodbye! See you tomorrow.' },
          { word: 'name', translation: { en: 'name', ru: 'имя', kg: 'аты' }, phonetic: '/neɪm/', partOfSpeech: 'noun', example: 'My name is John.' },
          { word: 'nice', translation: { en: 'nice', ru: 'приятный', kg: 'жагымдуу' }, phonetic: '/naɪs/', partOfSpeech: 'adjective', example: 'Nice to meet you!' },
          { word: 'meet', translation: { en: 'meet', ru: 'встречать', kg: 'жолугуу' }, phonetic: '/miːt/', partOfSpeech: 'verb', example: 'I am happy to meet you.' },
        ],
        grammar: {
          title: { en: 'The verb "to be"', ru: 'Глагол "to be"', kg: '"to be" этиши' },
          explanation: { en: 'The verb "to be" is used to describe states of being.', ru: 'Глагол "to be" используется для описания состояний.', kg: '"to be" этиши абалдарды сүрөттөө үчүн колдонулат.' },
          examples: ['I am a student.', 'You are my friend.', 'She is a teacher.', 'They are happy.'],
          rules: {
            en: ['I → am', 'You/We/They → are', 'He/She/It → is'],
            ru: ['I → am', 'You/We/They → are', 'He/She/It → is'],
            kg: ['I → am', 'You/We/They → are', 'He/She/It → is'],
          },
        },
      },
      {
        title: { en: 'Numbers & Counting', ru: 'Числа и счет', kg: 'Сандар жана саноо' },
        description: { en: 'Master numbers from 1 to 100 and basic counting.', ru: 'Освойте числа от 1 до 100 и основы счета.', kg: '1ден 100гө чейинки сандарды жана саноону үйрөнүңүз.' },
        level: 'A1', order: 2, estimatedMinutes: 20, totalPoints: 100,
        tags: ['numbers', 'basics'],
        vocabulary: [
          { word: 'one', translation: { en: 'one', ru: 'один', kg: 'бир' }, phonetic: '/wʌn/', partOfSpeech: 'number', example: 'I have one cat.' },
          { word: 'ten', translation: { en: 'ten', ru: 'десять', kg: 'он' }, phonetic: '/ten/', partOfSpeech: 'number', example: 'There are ten students.' },
          { word: 'hundred', translation: { en: 'hundred', ru: 'сто', kg: 'жүз' }, phonetic: '/ˈhʌndrəd/', partOfSpeech: 'number', example: 'One hundred people came.' },
          { word: 'count', translation: { en: 'count', ru: 'считать', kg: 'саноо' }, phonetic: '/kaʊnt/', partOfSpeech: 'verb', example: 'Can you count to ten?' },
          { word: 'number', translation: { en: 'number', ru: 'число', kg: 'сан' }, phonetic: '/ˈnʌmbər/', partOfSpeech: 'noun', example: 'What is your phone number?' },
        ],
        grammar: {
          title: { en: 'Articles: a / an', ru: 'Артикли: a / an', kg: 'Артикльдер: a / an' },
          explanation: { en: 'Use "a" before consonant sounds and "an" before vowel sounds.', ru: 'Используйте "a" перед согласными звуками и "an" перед гласными.', kg: 'Үнсүз тыбыштардын алдында "a", үндүү тыбыштардын алдында "an" колдонуңуз.' },
          examples: ['a cat', 'a dog', 'an apple', 'an orange', 'an umbrella'],
          rules: {
            en: ['a + consonant sound: a book, a university', 'an + vowel sound: an hour, an apple'],
            ru: ['a + согласный звук: a book', 'an + гласный звук: an apple'],
            kg: ['a + үнсүз тыбыш: a book', 'an + үндүү тыбыш: an apple'],
          },
        },
      }
    ];

    const createdLessons = [];
    for (const lessonData of lessonsData) {
      const lesson = await Lesson.create({ ...lessonData, exercises: [] });
      createdLessons.push(lesson);
    }

    // ─── EXERCISES ──────────────────────────────────────────────────────────────
    const exercisesPerLesson = [
      [
        { type: 'multiple-choice', question: { en: 'How do you greet someone in English?', ru: 'Как вы здороваетесь по-английски?', kg: 'Англисче кантип саламдашасыз?' }, options: ['Goodbye', 'Hello', 'Sorry', 'Please'], answer: 'Hello', points: 10, order: 1 },
        { type: 'multiple-choice', question: { en: 'Which is correct?', ru: 'Как правильно?', kg: 'Кайсынысы туура?' }, options: ['I am name John', 'My name is John', 'Name me John', 'I is John'], answer: 'My name is John', points: 10, order: 2 },
        { type: 'fill-blank', question: { en: 'Nice to ___ you! (meet/met/meeting)', ru: 'Nice to ___ you! (meet/met/meeting)', kg: 'Nice to ___ you! (meet/met/meeting)' }, options: [], answer: 'meet', hint: { en: 'Base form of the verb', ru: 'Начальная форма глагола', kg: 'Этиштин негизги формасы' }, points: 10, order: 3 },
      ],
      [
        { type: 'multiple-choice', question: { en: 'What comes after "nine"?', ru: 'Что идет после "nine"?', kg: '"nine"дан кийин эмне келет?' }, options: ['eight', 'eleven', 'ten', 'twelve'], answer: 'ten', points: 10, order: 1 },
      ]
    ];

    for (let i = 0; i < createdLessons.length; i++) {
      const lesson = createdLessons[i];
      const exData = exercisesPerLesson[i] || [];
      const exerciseIds = [];
      for (const ex of exData) {
        const exercise = await Exercise.create({ ...ex, lessonId: lesson._id });
        exerciseIds.push(exercise._id);
      }
      await Lesson.findByIdAndUpdate(lesson._id, { exercises: exerciseIds });
    }

    // ─── DICTIONARY ─────────────────────────────────────────────────────────────
    const words = [
      { 
        word: 'happy', 
        phonetic: '/ˈhæpi/', 
        partOfSpeech: 'adjective', 
        level: 'A1', 
        definitions: [{ 
          meaning: { 
            en: 'Feeling or showing pleasure or contentment.', 
            ru: 'Чувство удовольствия или удовлетворенности.', 
            kg: 'Жагымдуу сезим же канааттануу.' 
          }, 
          examples: ['She was happy to see her friend.', 'Happy birthday!'] 
        }], 
        synonyms: ['joyful', 'glad'], 
        antonyms: ['sad'] 
      },
      { 
        word: 'travel', 
        phonetic: '/ˈtrævl/', 
        partOfSpeech: 'verb', 
        level: 'A2', 
        definitions: [{ 
          meaning: { 
            en: 'To make a journey from one place to another.', 
            ru: 'Совершать путешествие из одного места в другое.', 
            kg: 'Бир жерден экинчи жерге саякаттоо.' 
          }, 
          examples: ['I love to travel the world.', 'We traveled by train.'] 
        }], 
        synonyms: ['journey'], 
        antonyms: ['stay'] 
      },
    ];

    await Dictionary.insertMany(words);
    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seedData();
