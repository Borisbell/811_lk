const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export const courseImages: Record<string, string> = {
  'Математика': image('course-petr-top100.webp'),
  'Русский язык': image('course-olga-transparent.webp'),
  'Информатика': image('course-elena-transparent.webp'),
};

export const catalogTeacherImage = image('catalog-teacher-nadezhny.png');
