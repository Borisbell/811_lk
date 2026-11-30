import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  canShowOnboardingOn, ONBOARDING_STORAGE_KEY, parseOnboardingStage, readOnboardingStage, writeOnboardingStage,
} from './onboardingState';

const memory = () => {
  const map = new Map<string, string>();
  return { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => map.set(key, value), map };
};

test('legacy onboarding state remains readable', () => {
  const storage = memory();
  assert.equal(ONBOARDING_STORAGE_KEY, 'lectarium-onboarding-stage-v2');
  assert.equal(readOnboardingStage(storage), 'film');
  writeOnboardingStage(storage, 'highlight');
  assert.equal(readOnboardingStage(storage), 'highlight');
  assert.deepEqual([...storage.map.keys()], [ONBOARDING_STORAGE_KEY]);
  assert.equal(parseOnboardingStage('done'), 'done');
  assert.equal(parseOnboardingStage('invalid'), 'film');
});

test('checkout routes defer the onboarding until the student area', () => {
  assert.equal(canShowOnboardingOn('/checkout'), false);
  assert.equal(canShowOnboardingOn('/success'), false);
  assert.equal(canShowOnboardingOn('/catalog'), true);
  assert.equal(canShowOnboardingOn('/profile'), true);
});

test('legacy film is preserved but automatic onboarding is no longer mounted', () => {
  const film = readFileSync(new URL('./OnboardingFilm.tsx', import.meta.url), 'utf8');
  assert.match(film, /uchi-purple-clean\.mp4/);
  assert.match(film, /autoPlay/);
  assert.match(film, /playsInline/);
  assert.match(film, /onEnded=\{\(\) => end\('completed'\)\}/);
  assert.match(film, /text="Пропустить"/);
  assert.match(film, /toggleSound/);
  assert.match(film, /className="lr-ob-video"/);
  const styles = readFileSync(new URL('./onboarding.css', import.meta.url), 'utf8');
  assert.match(styles, /\.lr-ob-video[^}]*object-fit: contain/);
  assert.doesNotMatch(film, /\bloop(?:=|\s)/);
  const app = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /OnboardingLayer/);
});
