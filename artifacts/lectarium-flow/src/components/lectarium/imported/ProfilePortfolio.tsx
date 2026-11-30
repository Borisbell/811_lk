import { Award, ChevronDown, Download, FileText } from 'lucide-react';
import { portfolioYears, downloadPortfolioAward } from '../portfolioExamples';
import { ImpButton } from './ImportedModal';
import './profile-portfolio.css';

export function ProfilePortfolio({ populated }: { populated: boolean }) {
  if (!populated) {
    return (
      <p className="lr-imp-body lr-empty-copy" data-testid="empty-portfolio">
        Пока наград нет. Здесь будут храниться твои грамоты и сертификаты за участие в олимпиадах, конкурсах и марафонах.
      </p>
    );
  }
  return (
    <div className="lr-imp-portfolio" data-testid="list-portfolio">
      {portfolioYears.map(year => (
        <details key={year.id} className="lr-imp-portfolio-year" open data-testid={`portfolio-year-${year.id}`}>
          <summary className="lr-imp-portfolio-summary" data-testid={`button-portfolio-year-${year.id}`}>
            <span className="lr-imp-portfolio-year-label">{year.label}</span>
            <ChevronDown size={24} aria-hidden="true" className="lr-imp-portfolio-chevron" />
          </summary>
          <div className="lr-imp-portfolio-months">
            {year.months.map(month => (
              <section key={month.id} className="lr-imp-portfolio-month" aria-labelledby={`pf-${year.id}-${month.id}`}>
                <h3 className="lr-imp-portfolio-month-title" id={`pf-${year.id}-${month.id}`}>{month.label}</h3>
                <ul className="lr-imp-portfolio-list">
                  {month.awards.map(award => (
                    <li key={award.id} className="lr-imp-portfolio-row" data-testid={`row-portfolio-${award.id}`}>
                      <span className={`lr-imp-portfolio-icon ${award.kind === 'Грамота' ? 'is-award' : 'is-cert'}`} aria-hidden="true">
                        {award.kind === 'Грамота' ? <Award size={24} /> : <FileText size={24} />}
                      </span>
                      <span className="lr-imp-portfolio-info">
                        <span className="lr-imp-portfolio-kind">{award.kind}</span>
                        <span className="lr-imp-portfolio-title">{award.title}</span>
                      </span>
                      <ImpButton variant="secondary" size="medium" className="lr-imp-portfolio-download" text="Скачать"
                        iconLeft={<Download size={20} aria-hidden="true" />}
                        aria-label={`Скачать: ${award.kind} «${award.title}»`}
                        data-testid={`button-download-${award.id}`}
                        onClick={() => downloadPortfolioAward(award, year.label, month.label)} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
