import { useState } from 'react';
import { useSearch } from 'wouter';
import { profilePurchaseHistory } from '../profilePurchaseHistory';
import { parseCatalogStage } from '../catalogStageState';
import { allBillingExamples, billingExamples, exampleRenewal, setExampleRenewal, type BillingExampleId } from '../profileBillingExamples';
import { displayDate } from './PurchaseDetails';
import { PurchaseHistoryTable, type PurchaseHistoryRow } from './PurchaseHistoryTable';
import { ProfilePortfolio } from './ProfilePortfolio';
import { Copy, CreditCard, LogOut, Trash2 } from 'lucide-react';
import { Surface } from '@uchi/ui-kit';
import { AppShell } from '../AppShell';
import type { CourseOffer, Purchase, StudentProfile } from '../prototypeState';
import type { CourseSubject } from '../subjects';
import { ImportedModal, ImportedToast, ImpButton, ModalActions, ModalTitle, useImportedToast } from './ImportedModal';
import { importedAsset, useDocumentTitle, useImportedState } from './importedState';
import './imported.css';
import './profile.css';

type View = 'cards' | { copy: string } | { renewalId: BillingExampleId };

const CARD_EXPIRY: Record<string, string> = { '7319': '09/36', '5102': '09/32' };

export function ImportedProfileScreen({ profile, purchases, offers, onNavigate, onOpenCourse }: {
  profile: StudentProfile;
  purchases: Purchase[];
  offers: Record<CourseSubject, CourseOffer>;
  onNavigate: (path: string) => void;
  onOpenCourse: (subject: CourseSubject) => void;
}) {
  const [state, update] = useImportedState(profile.grade);
  const search = useSearch();
  const showPurchases = parseCatalogStage(search) === 'purchased';
  const purchaseHistory = profilePurchaseHistory(purchases, offers, search);
  const [view, setView] = useState<View | null>(null);
  const toast = useImportedToast();
  useDocumentTitle('Профиль — Учи.ру');
  const close = () => setView(null);
  const login = profile.login.trim();
  const renewalPurchase = view && typeof view === 'object' && 'renewalId' in view
    ? allBillingExamples.find(purchase => purchase.id === view.renewalId) : undefined;
  const renewalEnabled = renewalPurchase ? exampleRenewal(state, renewalPurchase.id) : false;

  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); toast.show('Скопировано'); }
    catch { setView({ copy: value }); }
  };
  const confirmRenewal = () => {
    if (!renewalPurchase) return;
    const enable = !exampleRenewal(state, renewalPurchase.id);
    update(s => ({ billingRenewals: setExampleRenewal(s.billingRenewals, renewalPurchase.id, enable) }));
    close();
    toast.show(`${renewalPurchase.title}: автопродление ${enable ? 'включено' : 'отключено'}. Доступ до ${displayDate(renewalPurchase.accessEndsAt)}.`);
  };
  const removeCard = (card: string) => {
    update((s) => ({ cards: s.cards.filter((c) => c !== card) }));
    toast.show('Карта удалена из прототипа');
  };
  const renewalAction = (id: BillingExampleId, title: string) => {
    const enabled = exampleRenewal(state, id);
    return <ImpButton variant="secondary" size="medium" className="lr-imp-purchase-action"
      data-testid={`button-renewal-${id}`} aria-label={`${enabled ? 'Отключить' : 'Включить'} автопродление: ${title}`}
      onClick={() => setView({ renewalId: id })} text={enabled ? 'Отключить автопродление' : 'Включить автопродление'} />;
  };
  const courseRows: PurchaseHistoryRow[] = purchaseHistory.map(purchase => ({
      id: `purchase-${purchase.subject}`, title: purchase.title, planName: purchase.planName,
      purchase: purchase.exampleId ? { ...purchase, autoRenew: exampleRenewal(state, purchase.exampleId) } : purchase,
      infoAction: <ImpButton text="О курсе" variant="tertiary" size="medium"
        data-testid={`button-history-course-${purchase.subject}`} onClick={() => onOpenCourse(purchase.subject)} />,
      action: purchase.exampleId ? renewalAction(purchase.exampleId, purchase.title) : null,
    }));
  const trainerRows: PurchaseHistoryRow[] = billingExamples.map(purchase => {
      const enabled = exampleRenewal(state, purchase.id);
      return {
        id: `billing-${purchase.id}`, title: purchase.title,
        description: purchase.contents,
        note: purchase.kind === 'package' ? 'Автопродление для всего пакета.' : undefined,
        purchase: { ...purchase, autoRenew: enabled },
        action: renewalAction(purchase.id, purchase.title),
      };
    });

  return (
    <AppShell active="profile" onNavigate={onNavigate} imported="night">
      <div className="lr-imported lr-imp-profile lr-imp-profile-night" data-testid="page-profile">
        <div className="lr-imp-page lr-imp-profile-page">
          <div className="lr-imp-profile-heading">
            <h1 className="lr-imp-h1">Профиль</h1>
            <ImpButton variant="brand" size="medium" data-testid="button-logout" onClick={() => onNavigate('/logout')} text="Выйти" iconLeft={<LogOut size={16} aria-hidden="true" />} />
          </div>

          <section className="lr-imp-profile-panel" id="personal" tabIndex={-1} aria-labelledby="h-personal">
            <Surface className="lr-imp-profile-surface">
            <h2 className="lr-imp-h2" id="h-personal">Личные данные</h2>
            <dl className="lr-imp-personal-data">
              <div><dt>Имя</dt><dd data-testid="text-profile-name">{profile.name.trim() || 'Не указано'}</dd></div>
              <div><dt>Класс</dt><dd data-testid="text-profile-grade">{profile.grade} класс</dd></div>
              <div className="lr-imp-empty-cell" />
              <div><dt>Логин</dt><dd data-testid="text-profile-login">{login || 'Не указан'}
                {login && <button type="button" className="lr-imp-icon-button" aria-label="Скопировать логин" data-testid="button-copy-login" onClick={() => copy(login)}><Copy size={20} aria-hidden="true" /></button>}
              </dd></div>
              <div><dt>Пароль</dt><dd className="lr-imp-muted" data-testid="text-profile-password">Не хранится в прототипе</dd></div>
              <div><dt>ID</dt><dd className="lr-imp-muted" data-testid="text-profile-id">Не присвоен</dd></div>
            </dl>
            <div className="lr-imp-personal-actions">
              <ImpButton variant="primary" size="medium" data-testid="button-parent" text="Родителю" iconLeft={<img className="lr-parent-icon" src={`${import.meta.env.BASE_URL}images/profile-parent-statistic.svg`} width={24} height={24} alt="" aria-hidden="true" />} />
            </div>
            </Surface>
          </section>

          <section className="lr-imp-profile-panel" id="purchases" tabIndex={-1} aria-labelledby="h-purchases">
            <h2 className="lr-imp-h2" id="h-purchases">Покупки и сохранённые карты</h2>
            <div className="lr-imp-purchases-demo" data-testid="section-demo-billing">
                <div id="imp-demo-billing">
                  <div className="lr-imp-purchase-groups" data-testid={!showPurchases ? 'empty-purchases' : undefined}>
                    <section aria-labelledby="h-course-purchases" data-testid="section-course-purchases">
                      <Surface className="lr-imp-profile-surface">
                      <h3 className="lr-imp-card-heading" id="h-course-purchases">Курсы подготовки к экзаменам</h3>
                      {showPurchases && courseRows.length ? <PurchaseHistoryTable rows={courseRows} label="Покупки курсов" /> : (
                        <div className="lr-imp-purchases-empty">
                          <p className="lr-imp-body lr-empty-copy">Пока покупок нет</p>
                          <ImpButton text="Выбрать курс" variant="brand" data-testid="button-profile-catalog" onClick={() => onNavigate('/catalog')} />
                        </div>
                      )}
                      {showPurchases && courseRows.length > 0 && (
                        <p className="lr-imp-course-service-note" data-testid="text-course-service-note">Сервис предоставляется ООО "ПРЕПРЕП.РУ".</p>
                      )}
                      </Surface>
                    </section>
                    <section aria-labelledby="h-trainer-purchases" data-testid="section-trainer-purchases">
                      <Surface className="lr-imp-profile-surface">
                      <h3 className="lr-imp-card-heading" id="h-trainer-purchases">Школьные предметы</h3>
                      {showPurchases ? <PurchaseHistoryTable rows={trainerRows} label="Покупки школьных предметов" /> : (
                        <div className="lr-imp-purchases-empty">
                          <p className="lr-imp-body lr-empty-copy">Пока покупок нет</p>
                          <ImpButton text="Выбрать тренажёр" variant="brand" data-testid="button-profile-trainers" onClick={() => onNavigate('/games-pricing')} />
                        </div>
                      )}
                      </Surface>
                    </section>
                  </div>
                  {showPurchases && <ImpButton variant="tertiary" className="lr-imp-cards-button" data-testid="button-saved-cards" onClick={() => setView('cards')}
                    text="Сохранённые карты" iconLeft={<CreditCard size={20} aria-hidden="true" />} />}
                </div>
            </div>
          </section>

          <section className="lr-imp-profile-panel" id="portfolio" tabIndex={-1} aria-labelledby="h-portfolio">
            <h2 className="lr-imp-h2" id="h-portfolio">Портфолио</h2>
            <ProfilePortfolio populated={showPurchases} />
          </section>
          <div className="lr-imp-profile-footer">
            <a className="lr-imp-profile-terms-link" data-testid="link-terms" href="https://static.uchi.ru/files/ultima_frontend/math_landing/modal/offert.pdf" target="_blank" rel="noreferrer">
              Условия использования сервиса
            </a>
          </div>
        </div>
        <ImportedToast message={toast.message} />
      </div>

      <ImportedModal open={Boolean(view)} onClose={close} night>
        {renewalPurchase && <>
          <ModalTitle>{renewalEnabled ? 'Отключить' : 'Включить'} автопродление?</ModalTitle>
          <p className="lr-imp-body">{renewalPurchase.title}</p>
          <p className="lr-imp-quiet lr-imp-gap">Доступ сохранится до {displayDate(renewalPurchase.accessEndsAt)}. {renewalPurchase.kind === 'package'
            ? 'Изменение относится ко всему пакету, а не к отдельным предметам.'
            : 'Автопродление других предметов и пакетов не изменится.'}</p>
          <p className="lr-imp-quiet lr-imp-gap">Действие демонстрационное, платежи не выполняются.</p>
          <ModalActions>
            <ImpButton text="Отмена" variant="secondary" data-testid="button-renewal-cancel" onClick={close} />
            <ImpButton data-testid="button-renewal-confirm" onClick={confirmRenewal} text={renewalEnabled ? 'Отключить' : 'Включить'} />
          </ModalActions>
        </>}
        {view === 'cards' && <>
          <ModalTitle>Сохранённые карты</ModalTitle>
          <p className="lr-imp-quiet lr-imp-demo-note">Демонстрационные карты прототипа.</p>
          <div className="lr-imp-bank-cards" data-testid="list-demo-cards">
            {state.cards.length ? state.cards.map((n) => (
              <Surface key={n} className="lr-imp-bank-card" data-testid={`card-demo-${n}`}>
                <img src={importedAsset('mir.svg')} alt="МИР" />
                <div className="lr-imp-bank-info">**** {n}<small>Действует до {CARD_EXPIRY[n]}</small></div>
                <button type="button" className="lr-imp-icon-button" aria-label={`Удалить карту ${n}`} data-testid={`button-remove-card-${n}`} onClick={() => removeCard(n)}>
                  <Trash2 size={20} aria-hidden="true" />
                </button>
              </Surface>
            )) : <p className="lr-imp-body lr-empty-copy" data-testid="empty-demo-cards">Сохранённых карт пока нет.</p>}
          </div>
        </>}
        {view && typeof view === 'object' && 'copy' in view && <>
          <ModalTitle>Копирование</ModalTitle>
          <p className="lr-imp-body">Выдели и скопируй значение:</p>
          <p className="lr-imp-quiz-question lr-imp-select-all lr-imp-gap">{view.copy}</p>
        </>}
      </ImportedModal>
    </AppShell>
  );
}
