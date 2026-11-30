import { quizQuestions, type QuizQuestion } from './quizData';

const maths = quizQuestions();
const extraMaths: QuizQuestion[] = [
  { q: 'Вычисли: 7 × 8 − 12', a: ['42', '44', '46', '54'], correct: 1, explain: '7 × 8 = 56, затем 56 − 12 = 44.' },
  { q: 'Найди периметр квадрата со стороной 9 см.', a: ['18 см', '27 см', '36 см', '81 см'], correct: 2, explain: 'У квадрата четыре равные стороны: 4 × 9 = 36 см.' },
  { q: 'Сократи дробь 12/18.', a: ['1/2', '2/3', '3/4', '4/5'], correct: 1, explain: 'Делим числитель и знаменатель на 6: 12/18 = 2/3.' },
];

/** Layout examples are separate from the student's saved homework. */
export const homeworkExamples = [
  { id: 'two', title: 'Задание по математике № 17 от Валентины Алексеевны', subtitle: 'Математика · 8 класс', questions: maths.slice(0, 2) },
  { id: 'six', title: 'Задание по математике № 18 от Валентины Алексеевны', subtitle: 'Математика · 8 класс', questions: [...maths, ...extraMaths] },
];
