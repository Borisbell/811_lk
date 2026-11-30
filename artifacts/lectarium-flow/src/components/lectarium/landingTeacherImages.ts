// Landing portraits are a separate artwork set from the catalog portraits.
export const landingTeacherImages = {
  'Математика': 'course-teachers/maths-nadezhny-ege.png',
  'Русский язык': 'course-teachers/russian-kupchenkova-ege.png',
  'Информатика': 'course-teachers/informatics-sysovsky-ege.png',
} as const;

export const landingTeacherImageSize = { width: 1306, height: 1302 } as const;

// The teacher panel has its own taller portraits; hero artwork stays unchanged.
export const teacherPanelImages = {
  'Математика': 'teacher-panels/maths-nadezhny-ege.png',
  'Русский язык': 'teacher-panels/russian-kupchenkova-ege.png',
  'Информатика': 'teacher-panels/informatics-sysovsky-ege.png',
} as const;

export const teacherPanelImageSize = { width: 796, height: 994 } as const;
