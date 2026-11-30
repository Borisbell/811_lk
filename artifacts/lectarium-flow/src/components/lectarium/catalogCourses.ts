import { getTeacherShortName } from './teacherNames.ts';

export type CatalogExam = 'ЕГЭ' | 'ОГЭ';
export type CatalogExamFilter = CatalogExam | null;

export const catalogGrades = [8, 9, 10, 11] as const;

// The prototype distinguishes exam tracks, not individual school-year curricula.
export function catalogExamForGrade(grade: number): CatalogExamFilter {
  if (grade === 8 || grade === 9) return 'ОГЭ';
  if (grade === 10 || grade === 11) return 'ЕГЭ';
  return null;
}

export function catalogGradeForExam(exam: CatalogExamFilter, grade: number | null): number | null {
  if (exam === null) return null;
  if (grade !== null && catalogExamForGrade(grade) === exam) return grade;
  return exam === 'ЕГЭ' ? 10 : 9;
}

export function hasNonDefaultCatalogFilters(
  exam: CatalogExamFilter, subjects: readonly string[], grade: number | null, profileGrade: number,
): boolean {
  return subjects.length > 0 || exam === 'ОГЭ' ||
    (exam === 'ЕГЭ' && grade !== catalogGradeForExam('ЕГЭ', profileGrade));
}

export type CatalogCourse = {
  id: string;
  subject: string;
  subjectPhrase: string;
  exam: CatalogExam;
  teacher: string;
  teacherInstrumental: string;
  image: string;
};

// One entry per supplied portrait; exam and teacher follow the source filenames.
export const catalogCourses: readonly CatalogCourse[] = [
  { id: 'maths-ege', subject: 'Математика', subjectPhrase: 'по профильной математике', exam: 'ЕГЭ', teacher: 'Дмитрий Надежный', teacherInstrumental: 'Дмитрием Надежным', image: 'maths-nadezhny-ege.png' },
  { id: 'russian-ege', subject: 'Русский язык', subjectPhrase: 'по русскому языку', exam: 'ЕГЭ', teacher: 'Виктория Купченкова', teacherInstrumental: 'Викторией Купченковой', image: 'russian-kupchenkova-ege.png' },
  { id: 'informatics-ege', subject: 'Информатика', subjectPhrase: 'по информатике', exam: 'ЕГЭ', teacher: 'Виктор Сысовский', teacherInstrumental: 'Виктором Сысовским', image: 'informatics-sysovsky-ege.png' },
  { id: 'english-ege', subject: 'Английский язык', subjectPhrase: 'по английскому языку', exam: 'ЕГЭ', teacher: 'Аделя Каримова', teacherInstrumental: 'Аделей Каримовой', image: 'english-karimova-ege.png' },
  { id: 'history-ege', subject: 'История', subjectPhrase: 'по истории', exam: 'ЕГЭ', teacher: 'Юрий Фролов', teacherInstrumental: 'Юрием Фроловым', image: 'history-frolov-ege.png' },
  { id: 'literature-ege', subject: 'Литература', subjectPhrase: 'по литературе', exam: 'ЕГЭ', teacher: 'Кристина Трифонова', teacherInstrumental: 'Кристиной Трифоновой', image: 'literature-trifonova-ege.png' },
  { id: 'social-ege', subject: 'Обществознание', subjectPhrase: 'по обществознанию', exam: 'ЕГЭ', teacher: 'Ольга Сорокина', teacherInstrumental: 'Ольгой Сорокиной', image: 'social-sorokina-ege.png' },
  { id: 'maths-oge', subject: 'Математика', subjectPhrase: 'по математике', exam: 'ОГЭ', teacher: 'Полина Чижова', teacherInstrumental: 'Полиной Чижовой', image: 'maths-chizhova-oge.png' },
  { id: 'russian-oge', subject: 'Русский язык', subjectPhrase: 'по русскому языку', exam: 'ОГЭ', teacher: 'Алина Ельчанинова', teacherInstrumental: 'Алиной Ельчаниновой', image: 'russian-elchaninova-oge.png' },
  { id: 'informatics-oge', subject: 'Информатика', subjectPhrase: 'по информатике', exam: 'ОГЭ', teacher: 'Мария Рачкевич', teacherInstrumental: 'Марией Рачкевич', image: 'informatics-rachkevich-oge.png' },
  { id: 'english-oge', subject: 'Английский язык', subjectPhrase: 'по английскому языку', exam: 'ОГЭ', teacher: 'Ирина Денисова', teacherInstrumental: 'Ириной Денисовой', image: 'english-denisova-oge.png' },
  { id: 'biology-oge', subject: 'Биология', subjectPhrase: 'по биологии', exam: 'ОГЭ', teacher: 'Екатерина Грицай', teacherInstrumental: 'Екатериной Грицай', image: 'biology-gritsay-oge.png' },
  { id: 'geography-oge', subject: 'География', subjectPhrase: 'по географии', exam: 'ОГЭ', teacher: 'Варвара Полякова', teacherInstrumental: 'Варварой Поляковой', image: 'geography-polyakova-oge.png' },
  { id: 'history-oge', subject: 'История', subjectPhrase: 'по истории', exam: 'ОГЭ', teacher: 'Владимир Резниченко', teacherInstrumental: 'Владимиром Резниченко', image: 'history-reznichenko-oge.png' },
  { id: 'literature-oge', subject: 'Литература', subjectPhrase: 'по литературе', exam: 'ОГЭ', teacher: 'Ксения Фазылова', teacherInstrumental: 'Ксенией Фазыловой', image: 'literature-fazylova-oge.png' },
  { id: 'social-oge', subject: 'Обществознание', subjectPhrase: 'по обществознанию', exam: 'ОГЭ', teacher: 'Регина Тайсина', teacherInstrumental: 'Региной Тайсиной', image: 'social-taysina-oge.png' },
  { id: 'physics-oge', subject: 'Физика', subjectPhrase: 'по физике', exam: 'ОГЭ', teacher: 'Софья Бурулева', teacherInstrumental: 'Софьей Бурулевой', image: 'physics-buruleva-oge.png' },
  { id: 'chemistry-oge', subject: 'Химия', subjectPhrase: 'по химии', exam: 'ОГЭ', teacher: 'Ксения Бендюкевич', teacherInstrumental: 'Ксенией Бендюкевич', image: 'chemistry-bendyukevich-oge.png' },
];

export function getCatalogCourseTitle(course: CatalogCourse) {
  const displayName = getTeacherShortName(course.teacherInstrumental);
  return `${course.exam} ${course.subjectPhrase} с ${displayName}`;
}

export function filterCatalogCourses(exam: CatalogExamFilter, subjects: readonly string[], excludedCourseIds: readonly string[] = []) {
  return catalogCourses.filter((course) =>
    !excludedCourseIds.includes(course.id) &&
    (exam === null || course.exam === exam) &&
    (!subjects.length || subjects.includes(course.subject)));
}
