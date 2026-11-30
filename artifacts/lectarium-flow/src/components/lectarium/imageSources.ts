/** Optimized derivatives retain the original transparent artwork and proportions. */
export const optimizedImage = (src: string) => src.replace(/\.png$/, '.webp');

export function photoSources(src: string, sizes: string) {
  const optimized = optimizedImage(src);
  const dimensions = src.includes('/catalog-teachers/')
    ? [384, 653]
    : src.includes('/course-teachers/')
      ? [768, 1306]
      : src.includes('/teacher-panels/')
        ? [480, 796]
        : null;
  return {
    src: optimized,
    ...(dimensions ? {
      srcSet: `${optimized.replace(/\.webp$/, `-${dimensions[0]}.webp`)} ${dimensions[0]}w, ${optimized} ${dimensions[1]}w`,
      sizes,
    } : {}),
  };
}
