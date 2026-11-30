/** Shared prototype assortment. New amounts are illustrative, approved for the mockup, not live offers. */
export const SCHOOL_PRODUCTS = [
  { id: 'maths', title: 'Алгебра', subject: 'Математика', artwork: 'school-tiles/im_math.png', icon: 'school-icons/im_math.png', monthlyRub: 25, referenceDiscount: 93 },
  { id: 'russian', title: 'Русский язык', subject: 'Русский язык', artwork: 'school-tiles/im_rus.png', icon: 'school-icons/im_rus.png', monthlyRub: 17, referenceDiscount: 94 },
  { id: 'english', title: 'Английский язык', subject: 'Английский язык', artwork: 'school-tiles/im_eng.png', icon: 'school-icons/im_eng.png', monthlyRub: 17, referenceDiscount: 94 },
  { id: 'new-maths', title: 'Новая математика', subject: 'Математика', artwork: 'school-tiles/im_new_math.png', icon: 'school-icons/im_new_math.png', monthlyRub: 25, referenceDiscount: null },
  { id: 'textbook', title: 'Учебник', subject: 'Учебник', artwork: 'school-tiles/im_theory.png', icon: 'school-icons/im_theory.png', monthlyRub: 21, referenceDiscount: null },
  { id: 'biology', title: 'Биология', subject: 'Биология', artwork: 'school-tiles/im_biology.png', icon: 'school-icons/im_biology.png', monthlyRub: 21, referenceDiscount: 95 },
  { id: 'literature', title: 'Литература', subject: 'Литература', artwork: 'school-tiles/im_literature.png', icon: 'school-icons/im_literature.png', monthlyRub: 21, referenceDiscount: null },
  { id: 'chemistry', title: 'Химия', subject: 'Химия', artwork: 'school-tiles/im_chem.png', icon: 'school-icons/im_chem.png', monthlyRub: 25, referenceDiscount: null },
  { id: 'geography', title: 'География', subject: 'География', artwork: 'school-tiles/im_geography.png', icon: 'school-icons/im_geography.png', monthlyRub: 21, referenceDiscount: null },
  { id: 'physics', title: 'Физика', subject: 'Физика', artwork: 'school-tiles/im_physics.png', icon: 'school-icons/im_physics.png', monthlyRub: 25, referenceDiscount: null },
  { id: 'society', title: 'Обществознание', subject: 'Обществознание', artwork: 'school-tiles/im_socio.png', icon: 'school-icons/im_socio.png', monthlyRub: 33, referenceDiscount: 92 },
  { id: 'programming', title: 'Программирование', subject: 'Программирование', artwork: 'school-tiles/im_programming.png', icon: 'school-icons/im_programming.png', monthlyRub: 32, referenceDiscount: 87 },
] as const;

export type SchoolProductId = (typeof SCHOOL_PRODUCTS)[number]['id'];
