// Content checked against https://lectarium.ru/ege/maths-prof on 2026-10-30.
// Annual packaging and ten-month duration remain prototype conditions:
// the source is a subject page, not a verified annual-course page.
export const annualMathContent = {
  title: 'Годовой курс ЕГЭ по профильной математике',
  subtitle: 'Экономическая задача, стереометрия и параметры — разложим по полочкам. Разбор второй части без воды',
  cta: 'Подробнее о курсе',
  hours: 120,
  durationMonths: 10,
  // School-wide figures explicitly supplied in the user's statistics reference.
  statistics: [
    { value: '87', label: 'Средний балл наших пользователей' },
    { value: '84%', label: 'пользователей поступают на бюджет' },
    { value: '№1', label: 'Среди онлайн-школ для детей' },
  ],
  tariffNote: 'Состав тарифов — со страницы Лектариума. Цены на этой странице заданы для прототипа и не являются ценами Лектариума.',
  included: [
    { key: 'materials', title: 'Пакет материалов', description: 'Мини-занятия, конспекты, тесты, шпаргалки — ничего не нужно докупать' },
    { key: 'mocks', title: 'Регулярные пробники', description: 'С разбором ошибок от куратора' },
    { key: 'support', title: 'Онлайн-поддержка по предметам', description: 'Можно задать вопрос и получить ответ по теме' },
    { key: 'career', title: 'Профориентация', description: 'Тестирование от МГУ с подбором профессий' },
    { key: 'turnkey', title: 'Подготовка под ключ', description: 'Теория, практика, контроль успехов, поддержка от экспертов и психологов 24/7' },
  ],
  teacher: {
    name: 'Дмитрий Надежный',
    score: '85 баллов',
    experience: '9 лет',
    education: 'СПбГЭТУ «ЛЭТИ», два красных диплома; эксперт МЦКО',
    approach: 'Формулы не учат — их выводят',
    description: 'Автор собственной методики, которую используют школы',
  },
  // Adapted from the source's curriculum and FAQ, not invented guarantees.
  outcomes: [
    'Разберёшь все темы экзамена и отработаешь каждую тему на практике',
    'Научишься выводить и доказывать формулы ЕГЭ',
    'Освоишь вторую часть параллельно с первой',
    'Сможешь пересматривать записи занятий до конца учебного года',
    'Получишь ответ на вопрос по предмету в течение 15 минут',
    'Сможешь два раза в месяц встретиться с куратором и разобрать любую тему',
  ],
};
