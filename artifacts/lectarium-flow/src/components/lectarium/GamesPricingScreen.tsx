import { useId, useState } from 'react';
import { Checkbox, ChipGroup, Surface } from '@uchi/ui-kit';
import { AppShell } from './AppShell';
import { PageNavigation } from './PageNavigation';
import { ImpButton, ImportedModal, ModalActions, ModalTitle } from './imported/ImportedModal';
import { useDocumentTitle } from './imported/importedState';
import {
  BUNDLE, DEFAULT_PERIOD, DEFAULT_SELECTION, INSTALLMENT_COUNT, PRICING_PERIODS, PRICING_PRODUCTS,
  type PricingPeriodId, type PricingProductId,
  bundleTotalKopecks, canCheckout, formatRub, getPeriod, installmentsKopecks, selectedProducts,
  selectionTotalKopecks, toggleProduct, referenceMonthlyKopecks, bundleReferenceTotalKopecks,
  selectionReferenceTotalKopecks, formatInstallmentPreview,
} from './gamesPricingModel';
import './imported/imported.css';
import './games-pricing.css';

type Review = { kind: 'bundle' | 'selected'; parts: boolean } | null;

export function GamesPricingScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  useDocumentTitle('Тарифы по тренажерам');
  const [period, setPeriod] = useState<PricingPeriodId>(DEFAULT_PERIOD);
  const [selection, setSelection] = useState<PricingProductId[]>([...DEFAULT_SELECTION]);
  const [review, setReview] = useState<Review>(null);
  const titleId = useId();
  const p = getPeriod(period);
  const bundleTotal = bundleTotalKopecks(period);
  const selTotal = selectionTotalKopecks(selection, period);
  const selOk = canCheckout(selection);
  const isYear = period === 'year';
  const bundleOldTotal = bundleReferenceTotalKopecks(period);
  const selectedOldTotal = selectionReferenceTotalKopecks(selection, period);

  const reviewItems = review?.kind === 'bundle' ? BUNDLE.benefits : selectedProducts(selection).map((x) => x.title);
  const reviewTotal = review?.kind === 'bundle' ? bundleTotal : selTotal;
  const reviewParts = installmentsKopecks(reviewTotal);

  return (
    <AppShell active="practice" imported="night" onNavigate={onNavigate}>
      <div className="lr-imported lr-imp-page gp-page" aria-labelledby={titleId}>
        <PageNavigation parents={[{ label: 'Тренажёры', path: '/practice' }]} onNavigate={onNavigate} />
        <header className="gp-header">
          <h1 id={titleId} className="lr-imp-h1">Тарифы по тренажерам</h1>
          <div role="group" aria-label="Срок доступа" data-testid="group-period">
            <ChipGroup className="lr-imp-chip-group" chips={PRICING_PERIODS.map((x) => x.label)} selected={p.label}
              onSelect={(label) => { const next = PRICING_PERIODS.find((x) => x.label === label); if (next) setPeriod(next.id); }} />
          </div>
        </header>

        <div className="gp-columns">
          <Surface className="gp-bundle" aria-labelledby="gp-bundle-title" role="region" data-testid="card-bundle">
            <div className="gp-bundle-heading">
              <h2 id="gp-bundle-title" className="lr-imp-h2">Всё включено</h2>
              {isYear && <span className="gp-badge" title="Скидка при оплате за год">−{BUNDLE.referenceDiscount}%</span>}
            </div>
            <div className="gp-bundle-price">
              <p className="gp-price"><strong>{BUNDLE.monthlyRub} ₽</strong> / месяц
                {isYear && <del className="gp-old-price" aria-label="Цена без скидки за месяц" data-testid="text-bundle-old-monthly">{formatRub(referenceMonthlyKopecks(BUNDLE))}</del>}
              </p>
              {isYear && <p className="lr-imp-quiet" data-testid="text-bundle-billing-note">при оплате за год</p>}
            </div>
            <h3 className="lr-imp-sr-only">Что входит</h3>
            <ul className="gp-bundle-list">
              {BUNDLE.benefits.map((b) => <li key={b}>{b}</li>)}
            </ul>
            <div className="gp-total">
              <span>Итого за {p.durationLabel}</span>
              <span className="gp-total-prices">
                {isYear && <del className="gp-old-price" aria-label="Цена пакета без скидки" data-testid="text-bundle-old-total">{formatRub(bundleOldTotal)}</del>}
                <strong data-testid="text-bundle-total">{formatRub(bundleTotal)}</strong>
              </span>
            </div>
            <div className="gp-bundle-actions">
              <ImpButton text={p.purchaseLabel} variant="brand" fullWidth aria-haspopup="dialog" data-testid="button-buy-bundle"
                onClick={() => setReview({ kind: 'bundle', parts: false })} />
              <ImpButton text={`Частями ${formatInstallmentPreview(bundleTotal)}`} variant="secondary" fullWidth aria-haspopup="dialog" data-testid="button-buy-bundle-parts"
                onClick={() => setReview({ kind: 'bundle', parts: true })} />
            </div>
          </Surface>

          <Surface className="gp-products" role="region" aria-labelledby="gp-products-title" data-testid="card-products">
            <h2 id="gp-products-title" className="lr-imp-h2">Отдельные предметы</h2>
            <ul className="gp-product-list">
              {PRICING_PRODUCTS.map((x) => (
                <li key={x.id} className="gp-product">
                  <Checkbox className="gp-check" checked={selection.includes(x.id)} label={
                    <span className="gp-product-label">
                      <img className="gp-product-icon" src={`${import.meta.env.BASE_URL}images/${x.icon}`} width={24} height={24} alt="" aria-hidden="true" />
                      <span className="gp-product-name">{x.title}</span>
                      <span className="gp-product-pricing">
                        <span className="gp-product-price"><strong>{x.monthlyRub} ₽</strong> / месяц</span>
                        <span className="gp-product-badge">{isYear && x.referenceDiscount !== null ? `−${x.referenceDiscount}%` : ''}</span>
                      </span>
                    </span>
                  }
                    onChange={() => setSelection((s) => toggleProduct(s, x.id))} data-testid={`checkbox-product-${x.id}`} />
                </li>
              ))}
            </ul>
            <div className="gp-total" aria-live="polite">
              <span>{selOk ? `Итого за ${p.durationLabel}` : 'Выберите хотя бы один предмет'}</span>
              <span className="gp-total-prices">
                {isYear && selectedOldTotal > selTotal && <del className="gp-old-price" aria-label="Цена выбранного без скидки" data-testid="text-selected-old-total">{formatRub(selectedOldTotal)}</del>}
                <strong data-testid="text-selected-total">{formatRub(selTotal)}</strong>
              </span>
            </div>
            <div className="gp-actions">
              <ImpButton text={p.purchaseLabel} variant="brand" fullWidth disabled={!selOk} aria-haspopup="dialog" data-testid="button-buy-selected"
                onClick={() => setReview({ kind: 'selected', parts: false })} />
              <ImpButton text={selOk ? `Частями ${formatInstallmentPreview(selTotal)}` : 'Частями'} variant="secondary" fullWidth disabled={!selOk} aria-haspopup="dialog" data-testid="button-buy-parts"
                onClick={() => setReview({ kind: 'selected', parts: true })} />
            </div>
          </Surface>
        </div>

      </div>

      <ImportedModal open={review !== null} onClose={() => setReview(null)} night testId="dialog-pricing-review">
        <ModalTitle>{review?.parts ? 'Оплата частями' : 'Проверьте заказ'}</ModalTitle>
        <p className="gp-modal-warn" data-testid="text-no-payment">Оплата пока не подключена. Деньги не списываются, данные карты не запрашиваются.</p>
        <dl className="gp-review">
          <dt>Состав</dt><dd data-testid="text-review-items">{reviewItems.join(', ')}</dd>
          <dt>Срок</dt><dd data-testid="text-review-duration">{p.durationLabel}</dd>
          <dt>Итого</dt><dd data-testid="text-review-total"><strong>{formatRub(reviewTotal)}</strong></dd>
        </dl>
        {review?.parts && (
          <section aria-labelledby="gp-parts-title">
            <h3 id="gp-parts-title" className="gp-parts-title">График из {INSTALLMENT_COUNT} платежей</h3>
            <ol className="gp-parts">
              {reviewParts.map((v, i) => <li key={i} data-testid={`text-installment-${i}`}><span>Платёж {i + 1}</span><strong>{formatRub(v)}</strong></li>)}
            </ol>
          </section>
        )}
        <ModalActions>
          <ImpButton text="Понятно" onClick={() => setReview(null)} data-testid="button-review-close" />
        </ModalActions>
      </ImportedModal>
    </AppShell>
  );
}
