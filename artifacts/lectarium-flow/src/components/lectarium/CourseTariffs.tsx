import { Surface } from '@uchi/ui-kit';
import { CourseButton } from './CourseButton';
import { planNames, planPrices, type PlanId } from './coursePlans';
import { getTariffComparison, type ComparisonTariff } from './tariffComparison';
import './course-tariffs.css';

type Props = { tariffs: readonly ComparisonTariff[]; onChoosePlan: (plan: PlanId) => void };

export function CourseTariffs({ tariffs, onChoosePlan }: Props) {
  const { groups, plans } = getTariffComparison(tariffs);
  const rows = groups.flatMap((g) => g.rows);
  return (
    <div className="ct-grid">
      {plans.map((p) => (
        <Surface key={p.id} className={`ct-card ct-card-${p.id}`} role="article" aria-labelledby={`tariff-name-${p.id}`} style={{ backgroundColor: 'var(--ct-surface)' }}>
          <header className="ct-head">
            {p.id === 'pro' && <span className="ct-badge">Популярный</span>}
            <h3 className="ct-name" id={`tariff-name-${p.id}`}>{planNames[p.id]}</h3>
            <p className="ct-caption">{p.id === 'premium' ? p.caption : ''}</p>
            <strong className="ct-price" data-testid={`text-plan-price-${p.id}`}>{planPrices[p.id]} <span className="ct-price-period">/ месяц</span></strong>
            <div className="ct-action">
              <CourseButton tone={p.id === 'pro' ? 'brand' : 'primary'} text="Оформить" data-testid={`button-checkout-plan-${p.id}`} onClick={() => onChoosePlan(p.id)} />
            </div>
            <p className="ct-renewal">Автоматическое продление в конце месяца</p>
          </header>
          {p.inheritanceNotes.map((note) => (
            <p key={note} className="ct-inheritance">
              <span>{note}</span>
            </p>
          ))}
          <ul className="ct-benefits" role="list">
            {rows.filter((row) => p.own.has(row.source)).sort((a, b) => p.id === 'premium' ? Number(a.id === 'guarantee') - Number(b.id === 'guarantee') : 0).map((row) => (
              <li key={row.id} className={`ct-row${row.id === 'guarantee' ? ' is-guarantee' : ''}`}>
                <img className="ct-icon" src={`${import.meta.env.BASE_URL}images/course-outcome-check.png`} width={24} height={25} alt="" aria-hidden="true" />
                <span className="ct-text">
                  <span className="ct-label">{row.label}</span>
                  {row.detail && <span className="ct-detail">{row.id === 'guarantee'
                    ? <>вернём деньги при выполнении <a href="https://buildin.ai/share/21d4d394-18d1-47cb-a25f-857a9d939353" target="_blank" rel="noopener noreferrer">условий</a></>
                    : row.detail}</span>}
                </span>
              </li>
            ))}
          </ul>
        </Surface>
      ))}
    </div>
  );
}
