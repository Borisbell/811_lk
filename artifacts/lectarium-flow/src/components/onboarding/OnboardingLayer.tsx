import { useCallback, useEffect, useState } from 'react';
import { OnboardingFilm } from './OnboardingFilm';
import { OnboardingHighlight } from './OnboardingHighlight';
import {
  canShowOnboardingOn, onboardingStorage, ONBOARDING_REPLAY_EVENT, readOnboardingStage, writeOnboardingStage, type OnboardingStage,
} from './onboardingState';
import '../lectarium/imported/imported.css';
import './onboarding.css';

const MOBILE_QUERY = '(max-width: 767px)';

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return mobile;
}

export function OnboardingLayer({ route }: { route: string }) {
  const [stage, setStage] = useState<OnboardingStage>(() => readOnboardingStage(onboardingStorage()));
  const mobile = useIsMobile();
  const allowed = canShowOnboardingOn(route);

  const commit = useCallback((next: OnboardingStage) => {
    writeOnboardingStage(onboardingStorage(), next);
    setStage(next);
  }, []);

  useEffect(() => {
    const replay = () => setStage('film');
    window.addEventListener(ONBOARDING_REPLAY_EVENT, replay);
    return () => window.removeEventListener(ONBOARDING_REPLAY_EVENT, replay);
  }, []);

  const showFilm = allowed && stage === 'film';
  const showHighlight = allowed && stage === 'highlight';

  useEffect(() => {
    // Once shown, a reload/closed tab must not replay the film from scratch.
    // Keep the current in-memory film playing; next visit resumes at the hint.
    if (showFilm) writeOnboardingStage(onboardingStorage(), 'highlight');
  }, [showFilm]);

  if (showFilm) return <OnboardingFilm mobile={mobile} onDone={() => commit('highlight')} />;
  if (showHighlight) return (
    <OnboardingHighlight onAcknowledge={() => commit('done')} />
  );
  return null;
}
