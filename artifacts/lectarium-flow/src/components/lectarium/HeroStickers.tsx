const img = (n: string) => `${import.meta.env.BASE_URL}images/${n}`;

/* Exactly three decorative stickers per subject landing, floating around the hero portrait. */
const heroStickers: Record<string, readonly [string, string, string]> = {
  'Математика': ['course-sticker-st1-b38dfc6a.png', 'course-sticker-st2-3346950b.png', 'course-sticker-st3-4a27e0bd.png'],
  'Русский язык': ['course-sticker-st4-2c98ae37.png', 'course-sticker-st5-dbe0573b.png', 'course-sticker-st6-efa9febc.png'],
  'Информатика': ['course-sticker-st7-76ab2820.png', 'course-sticker-st8-6d0c2c23.png', 'course-sticker-st9-41985673.png'],
};

export function HeroStickers({ subject }: { subject: string }) {
  const stickers = heroStickers[subject];
  if (!stickers) return null;
  return (
    <div className="cd-hero-stickers" aria-hidden="true">
      {stickers.map((file, i) => (
        <img key={file} className={`cd-hero-sticker cd-hero-sticker-${i + 1}`} src={img(file)} width={720} height={720} alt="" decoding="async" />
      ))}
    </div>
  );
}
