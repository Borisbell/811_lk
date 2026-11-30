import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const component = readFileSync(new URL('../src/components/lectarium/CourseLearningTabs.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/components/lectarium/course-detail.css', import.meta.url), 'utf8');

test('mini-lessons tab embeds the provided responsive Rutube player', () => {
  assert.match(component, /activeStep\.id === 'theory' \|\| activeStep\.id === 'webinars' \? \(/);
  assert.match(component, /https:\/\/rutube\.ru\/play\/embed\/f43420646226a9f4db6d4961c8d840f2\/\?p=xNTaQpugB1gUNVcF7EfvwQ/);
  assert.match(component, /https:\/\/rutube\.ru\/play\/embed\/bde86032dca7898562e387dbe9f39648\/\?p=nES-KprxIwU0jFcP-w0Xzg/);
  assert.match(component, /title: 'Пример мини-занятия'/);
  assert.match(component, /title: 'Пример вебинара'/);
  assert.match(component, /allow="clipboard-write; autoplay"/);
  assert.match(component, /allowFullScreen/);
  assert.match(styles, /\.cd-learning-video \{[^}]*width: 100%;[^}]*aspect-ratio: 16 \/ 9;/);
  assert.doesNotMatch(component, /cd-learning-primary-action|Попробовать задания|Посмотреть пример|Открыть чат/);
  for (const id of ['theory', 'webinars', 'practice', 'mocks', 'support']) {
    const step = component.split(`id: '${id}',`)[1]?.split('\n  },')[0];
    assert.ok(step);
    assert.doesNotMatch(step, /primaryAction:|actionIcon:/);
  }
  assert.match(component, /className="cd-learning-art"/);
});

test('learning tabs fill for four seconds, auto-advance, and stop on interaction', () => {
  assert.match(component, /window\.setTimeout\([\s\S]*?4000/);
  assert.match(component, /\(currentIndex \+ 1\) % learningSteps\.length/);
  assert.match(component, /data-progress=\{autoAdvance && activeIndex === index \? 'running' : 'idle'\}/);
  assert.match(component, /setAutoAdvance\(false\)/);
  assert.match(component, /onPointerDownCapture=\{\(\) => setAutoAdvance\(false\)\}/);
  assert.match(component, /onFocusCapture=\{\(\) => setAutoAdvance\(false\)\}/);
  assert.match(styles, /@keyframes cd-learning-tab-progress[\s\S]*?transform: scaleX\(1\)/);
  assert.match(styles, /\.cd-learning-tab\[data-progress="running"\]::before \{ animation: cd-learning-tab-progress 4s linear forwards; \}/);
});
