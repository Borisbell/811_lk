import { useEffect, useState } from 'react';
import { Router as WouterRouter, useLocation, useSearch } from 'wouter';
import './components/lectarium/lectarium-redesign.css';
import { AppShell } from './components/lectarium/AppShell';
import { CatalogScreen } from './components/lectarium/StudentScreens';
import { ProfileScreen } from './components/lectarium/ProfileScreen';
import { PracticeScreen } from './components/lectarium/PracticeScreen';
import { HomeworkScreen } from './components/lectarium/imported/HomeworkScreen';
import { GamesPricingScreen } from './components/lectarium/GamesPricingScreen';
import { OlympiadScreen } from './components/lectarium/imported/OlympiadScreen';
import { CourseLandingPage } from './components/lectarium/CourseLandingPage';
import { PurchaseScreen } from './components/lectarium/PurchaseScreen';
import { completePurchase, courseOffers, initialState, parsePrototypeState, STORAGE_KEY, type PrototypeState } from './components/lectarium/prototypeState';
import { CHECKOUT_DRAFT_KEY, emptyDraft, instructionEmail, parseCheckoutDraft, receiptEmail, type CheckoutDraft } from './components/lectarium/purchase/checkoutModel';
import { getCoursePlans, type PlanId } from './components/lectarium/coursePlans';
import type { CourseSubject } from './components/lectarium/subjects';
import { coursePath, courseSubjectFromSearch } from './components/lectarium/courseLinks';
import { profileSectionFromHash, readDemoSignedOut, writeDemoSignedOut } from './components/lectarium/profileNavigation';
import { useRussianTypography } from './hooks/use-russian-typography';
import { catalogStageHref, withCatalogPreview } from './components/lectarium/catalogStageState';

const routes = new Set(['/catalog', '/catalog-list', '/practice', '/practice/homework', '/games-pricing', '/profile', '/course', '/checkout', '/success', '/olympiad']);
const aliases: Record<string, string> = {
  '/': '/catalog',
  '/catalog-grid': '/catalog',
};
function canonicalRoute(path: string) { return aliases[path] || (routes.has(path) ? path : '/catalog'); }

function AppFlow() {
  useRussianTypography();
  const [location, setLocation] = useLocation();
  const search = useSearch();
  const subjectFromUrl = canonicalRoute(location) === '/course' ? courseSubjectFromSearch(search) : undefined;
  const previewUnpurchased = new URLSearchParams(search).get('preview') === 'unpurchased';
  const [state, setState] = useState<PrototypeState>(() => {
    let stored = initialState;
    try { stored = parsePrototypeState(localStorage.getItem(STORAGE_KEY)); } catch { /* Storage can be unavailable. */ }
    return subjectFromUrl ? { ...stored, courseSubject: subjectFromUrl } : stored;
  });
  const [storageError, setStorageError] = useState('');
  const [draftStorageError, setDraftStorageError] = useState('');
  // Contact draft lives at app level in this tab's sessionStorage: survives back, retry and refresh.
  const [draft, setDraft] = useState<CheckoutDraft>(() => {
    try { return parseCheckoutDraft(window.sessionStorage.getItem(CHECKOUT_DRAFT_KEY)); } catch { return emptyDraft; }
  });
  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
      setDraftStorageError('');
    } catch {
      setDraftStorageError('Не удалось сохранить черновик заказа в этой вкладке. После перезагрузки введённые данные могут потеряться.');
    }
  }, [draft]);
  const [demoSignedOut, setDemoSignedOut] = useState(() => {
    try { return readDemoSignedOut(window.sessionStorage); } catch { return false; }
  });
  const [profileJump, setProfileJump] = useState(() => ({
    id: profileSectionFromHash(window.location.hash), request: 0,
  }));
  const route = canonicalRoute(location);
  useEffect(() => {
    if (subjectFromUrl) setState((previous) =>
      previous.courseSubject === subjectFromUrl ? previous : { ...previous, courseSubject: subjectFromUrl });
  }, [subjectFromUrl]);
  useEffect(() => {
    if (location !== route) setLocation(route, { replace: true });
  }, [location, route, setLocation]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError('');
    } catch {
      setStorageError('Не удалось сохранить изменения в браузере. Данные могут потеряться после перезагрузки.');
    }
  }, [state]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [route]);
  useEffect(() => {
    const readHash = () => setProfileJump((previous) => ({
      id: profileSectionFromHash(window.location.hash), request: previous.request + 1,
    }));
    window.addEventListener('hashchange', readHash);
    window.addEventListener('popstate', readHash);
    return () => {
      window.removeEventListener('hashchange', readHash);
      window.removeEventListener('popstate', readHash);
    };
  }, []);
  useEffect(() => {
    if (route !== '/profile' || demoSignedOut || !profileJump.id) return;
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(profileJump.id!);
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start',
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [route, profileJump, demoSignedOut]);

  const changeDemoSession = (signedOut: boolean) => {
    setDemoSignedOut(signedOut);
    try { writeDemoSignedOut(window.sessionStorage, signedOut); }
    catch { setStorageError('Не удалось сохранить состояние демосессии. После обновления страницы оно может сброситься.'); }
  };
  const go = (path: string) => {
    const [pathname, hash = ''] = path.split('#');
    const destination = canonicalRoute(pathname);
    const section = destination === '/profile' ? profileSectionFromHash(hash) : undefined;
    setProfileJump((previous) => ({ id: section, request: previous.request + 1 }));
    if (pathname === '/logout') {
      setDraft({ ...emptyDraft });
      changeDemoSession(true);
      setLocation(withCatalogPreview('/profile', search));
      return;
    }
    const anchor = destination === '/practice/homework' && hash === 'completed' ? 'completed' : section;
    setLocation(withCatalogPreview(`${destination}${anchor ? `#${anchor}` : ''}`, search));
  };
  const openCourse = (subject: CourseSubject) => {
    const purchase = state.purchases.find((item) => item.subject === subject);
    setState((previous) => ({ ...previous, courseSubject: subject, planId: purchase?.planId || 'pro' }));
    setLocation(withCatalogPreview(coursePath(subject), search));
  };
  const choosePlan = (planId: PlanId) => {
    setState((previous) => ({ ...previous, planId }));
    go('/checkout');
  };
  const goToPlans = () => {
    go('/course');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const plans = document.getElementById('lr-plans');
      plans?.focus({ preventScroll: true });
      plans?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }));
  };
  const plan = getCoursePlans(state.courseSubject).find((item) => item.id === state.planId)!;
  const purchase = state.purchases.find((item) => item.subject === state.courseSubject);
  let screen;
  if (route === '/catalog' || route === '/catalog-list') {
    screen = <CatalogScreen key={route} layout={route === '/catalog-list' ? 'list' : 'grid'} offers={courseOffers} purchases={state.purchases} grade={state.profile.grade} onNavigate={go} onOpenCourse={openCourse} />;
  } else if (route === '/practice') {
    screen = <PracticeScreen grade={state.profile.grade} onNavigate={go} />;
  } else if (route === '/practice/homework') {
    screen = <HomeworkScreen grade={state.profile.grade} onNavigate={go} />;
  } else if (route === '/games-pricing') {
    screen = <GamesPricingScreen onNavigate={go} />;
  } else if (route === '/profile') {
    screen = demoSignedOut
      ? <AppShell active="profile" onNavigate={go}>
          <section className="lr-content">
            <div className="lr-page-title"><h1>Демопрофиль закрыт</h1></div>
            <div className="lr-card">
              <p>Личные данные и покупки сохранены на этом устройстве. Настоящая авторизация пока не подключена.</p>
              <button type="button" className="lr-button" onClick={() => changeDemoSession(false)}>Открыть демопрофиль</button>
            </div>
          </section>
        </AppShell>
      : <ProfileScreen profile={state.profile} purchases={state.purchases} offers={courseOffers} onNavigate={go} onOpenCourse={openCourse} />;
  } else if (route === '/olympiad') {
    screen = <OlympiadScreen onNavigate={go} />;
  } else if (route === '/course') {
    screen = <CourseLandingPage subject={state.courseSubject} title={courseOffers[state.courseSubject].title} active={!previewUnpurchased && Boolean(purchase)} onNavigate={go} onChoosePlan={choosePlan} />;
  } else {
    const checkoutPlan = route === '/success' && purchase
      ? getCoursePlans(state.courseSubject).find((item) => item.id === purchase.planId)!
      : plan;
    screen = <PurchaseScreen subject={state.courseSubject} plan={checkoutPlan} purchase={purchase} success={route === '/success'}
      draft={draft} setDraft={setDraft}
      onBack={goToPlans} onHome={() => go('/catalog')}
      onCabinet={() => setLocation(catalogStageHref(search, 'purchased', '/catalog'))}
      onPaid={() => {
        if (!draft.orderId) return;
        const paidAmount = Number(plan.price.replace(/[^\d.,]/g, '').replace(',', '.'));
        const order = {
          orderId: draft.orderId, contactPhone: draft.phone.trim(),
          instructionEmail: instructionEmail(draft), receiptEmail: receiptEmail(draft),
          ...(Number.isFinite(paidAmount) && paidAmount >= 0 ? { paidAmount } : {}),
          paidAt: new Date().toISOString(),
        };
        setState((previous) => completePurchase(previous, order));
        setDraft((previous) => ({ ...previous, step: 'order', orderId: '', orderKey: '' }));
        setLocation(catalogStageHref(search, 'purchased', '/success'));
      }} />;
  }
  return <>{screen}{(storageError || draftStorageError) && <div className="lr-toast" role="alert">{storageError || draftStorageError}</div>}</>;
}

export default function App() {
  return <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><AppFlow /></WouterRouter>;
}
