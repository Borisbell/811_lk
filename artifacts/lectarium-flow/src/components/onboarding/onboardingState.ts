/**
 * Onboarding state is intentionally independent from the prototype state
 * (purchases, profile, catalog preview stage). It stores only one browser-local
 * stage: film -> highlight -> done.
 */
export type OnboardingStage = 'film' | 'highlight' | 'done';

export const ONBOARDING_STORAGE_KEY = 'lectarium-onboarding-stage-v2';
export const ONBOARDING_REPLAY_EVENT = 'lectarium:onboarding-replay';

/** Routes without the app navigation: the overlay waits until a normal app route. */
const DEFERRED_ROUTES = new Set(['/checkout', '/success']);

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** Accessing the storage property itself may throw in restricted browsers. */
export function onboardingStorage(): StorageLike | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

export function parseOnboardingStage(raw: string | null): OnboardingStage {
  return raw === 'highlight' || raw === 'done' ? raw : 'film';
}

export function readOnboardingStage(storage: StorageLike | undefined): OnboardingStage {
  try { return parseOnboardingStage(storage?.getItem(ONBOARDING_STORAGE_KEY) ?? null); }
  catch { return 'film'; }
}

export function writeOnboardingStage(storage: StorageLike | undefined, stage: OnboardingStage) {
  try { storage?.setItem(ONBOARDING_STORAGE_KEY, stage); } catch { /* Storage can be unavailable. */ }
}

export function canShowOnboardingOn(route: string) {
  return !DEFERRED_ROUTES.has(route);
}

/** «Новый пользователь»: replay the video and then the trainers hint. */
export function requestOnboardingReplay() {
  try { writeOnboardingStage(window.localStorage, 'film'); } catch { /* ignore */ }
  window.dispatchEvent(new Event(ONBOARDING_REPLAY_EVENT));
}
