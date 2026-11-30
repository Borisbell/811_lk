export type PortfolioAward = {
  id: string;
  title: string;
  kind: 'Грамота' | 'Сертификат';
};

export type PortfolioYear = {
  id: string;
  label: string;
  months: { id: string; label: string; awards: PortfolioAward[] }[];
};

/** Presentation fixtures only: purchases do not grant awards or modify learning records. */
export const portfolioYears: PortfolioYear[] = [
  {
    id: '2026-2027', label: '2026–2027 учебный год',
    months: [{
      id: 'september', label: 'Сентябрь',
      awards: [{ id: 'knowledge-marathon', kind: 'Грамота', title: 'Грамота за третье место класса по школе в марафоне «Навстречу знаниям»' }],
    }],
  },
  {
    id: '2025-2026', label: '2025–2026 учебный год',
    months: [
      { id: 'july', label: 'Июль', awards: [{ id: 'active-class-july', kind: 'Сертификат', title: 'Сертификат за участие в конкурсе «Активный класс»' }] },
      { id: 'june', label: 'Июнь', awards: [{ id: 'active-class-june', kind: 'Сертификат', title: 'Сертификат за участие в конкурсе «Активный класс»' }] },
      { id: 'april', label: 'Апрель', awards: [{ id: 'active-class-april', kind: 'Сертификат', title: 'Сертификат за участие в конкурсе «Активный класс»' }] },
      { id: 'february', label: 'Февраль', awards: [{ id: 'winter-olympiad', kind: 'Грамота', title: 'Похвальная грамота за участие в зимней олимпиаде по окружающему миру' }] },
    ],
  },
];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));
}

/** Self-contained printable example, not an official certificate from an external platform. */
export function portfolioAwardHtml(award: PortfolioAward, yearLabel: string, monthLabel: string) {
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(award.title)}</title>
<style>body{margin:0;padding:32px;background:#f5f3ff;color:#292344;font-family:Arial,sans-serif}
main{max-width:840px;margin:24px auto;padding:48px;border:3px solid #6950e8;border-radius:24px;background:white}
.brand{font-weight:700;color:#6950e8}h1{font-size:40px}h2{line-height:1.5;font-size:24px}
p{line-height:1.6}.note{margin-top:48px;font-size:14px;color:#625c75}
@media(max-width:600px){body{padding:12px}main{padding:24px}h1{font-size:32px}h2{font-size:20px}}
@media print{body{padding:0;background:white}main{margin:0;max-width:none}}</style>
</head><body><main><p class="brand">Учи.ру · Портфолио</p>
<h1>${escapeHtml(award.kind)}</h1><h2>${escapeHtml(award.title)}</h2>
<p>${escapeHtml(yearLabel)}<br>${escapeHtml(monthLabel)}</p>
<p class="note">Образец документа для прототипа. Не является официальной наградой.</p>
</main></body></html>`;
}

export function downloadPortfolioAward(award: PortfolioAward, yearLabel: string, monthLabel: string) {
  const blob = new Blob([portfolioAwardHtml(award, yearLabel, monthLabel)], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `portfolio-${award.id.replace(/[^a-z0-9-]/gi, '-')}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
