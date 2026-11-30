import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { InputField } from '@uchi/ui-kit';
import { formatConsultationPhone, normalizeConsultationPhone } from '../src/components/lectarium/consultationPhone.ts';

test('consultation accepts full Russian phone numbers entered or pasted in common formats', () => {
  for (const value of ['+7 (999) 123-45-67', '8 (999) 123-45-67', '9991234567', '79991234567']) {
    assert.equal(normalizeConsultationPhone(value), '+79991234567');
  }
  assert.equal(normalizeConsultationPhone('+7 495 123 45 67'), '+74951234567');
});

test('consultation rejects empty, partial, excessive, foreign and non-phone input', () => {
  for (const value of ['', ' ', '+7', '12345', '+799912345678', '+1 202 555 0123', '+7 abc 9991234567', '+7+9991234567', '+79999999999']) {
    assert.equal(normalizeConsultationPhone(value), null, value);
  }
});

test('prototype is inline, accessible and does not transmit or persist phone numbers', () => {
  const form = readFileSync(new URL('../src/components/lectarium/CourseConsultation.tsx', import.meta.url), 'utf8');
  const detail = readFileSync(new URL('../src/components/lectarium/CourseDetail.tsx', import.meta.url), 'utf8');
  assert.match(form, /onSubmit=\{submit\}/);
  assert.match(form, /event.preventDefault\(\)/);
  assert.match(form, /type: 'tel'/);
  assert.match(form, /'aria-invalid':/);
  assert.match(form, /role="alert"/);
  assert.match(form, /role=\{submitted \? 'status'/);
  assert.match(form, /setPhone\(''\)/);
  assert.match(form, /<InputField/);
  assert.match(form, /<Surface/);
  assert.match(form, /text="Записаться"/);
  assert.match(form, /Нажимая "Записаться", я соглашаюсь на передачу данных\. Оставляя номер телефона, я принимаю/);
  assert.match(form, /href="https:\/\/static\.uchi\.ru\/files\/ultima_frontend\/math_landing\/modal\/offert\.pdf"[^>]*>пользовательскую документацию<\/a>/);
  assert.match(form, /Спасибо за заявку!/);
  assert.match(form, /Свяжемся с вами в ближайшее время\./);
  assert.match(form, /text="Изменить номер" onClick=\{reset\}/);
  assert.doesNotMatch(form, /бесплатн|время занятия/);
  assert.doesNotMatch(form, /Прототип|демонстрация|cd-consult-note/);
  assert.doesNotMatch(form, /fetch\(|localStorage|sessionStorage|sendBeacon|XMLHttpRequest/);
  assert.match(detail, /<CourseConsultation \/>/);
  assert.doesNotMatch(detail, /data-testid="link-consultation"/);
});

test('post-submit state replaces the form and can return to an empty focused phone field', () => {
  const source = readFileSync(new URL('../src/components/lectarium/CourseConsultation.tsx', import.meta.url), 'utf8');
  assert.match(source, /if \(!normalizeConsultationPhone\(phone\)\)/);
  assert.match(source, /setSubmitted\(true\)/);
  assert.match(source, /submitted \? \(\s*<div className="cd-consult-edit"/);
  assert.match(source, /function reset\(\) \{\s*setSubmitted\(false\)/);
  assert.match(source, /requestAnimationFrame\(\(\) => formRef.current\?\.querySelector\('input'\)\?\.focus/);
  assert.match(source, /statusRef.current\?\.focus/);
});

test('phone mask formats typing and pasting without silently discarding extra digits', () => {
  assert.equal(formatConsultationPhone('9991234567'), '+7 (999) 123-45-67');
  assert.equal(formatConsultationPhone('89991234567'), '+7 (999) 123-45-67');
  assert.equal(formatConsultationPhone('+7 (999) 1'), '+7 (999) 1');
  assert.equal(formatConsultationPhone('+7 (999) '), '+7 (999');
  assert.equal(formatConsultationPhone('+7 (99'), '+7 (99');
  assert.equal(formatConsultationPhone(''), '');
  assert.equal(formatConsultationPhone('+1 202 555 0123'), '+1 202 555 0123');
  assert.equal(formatConsultationPhone('799912345678'), '799912345678');
});

test('actual kit InputField preserves telephone attributes and controlled input semantics', () => {
  const html = renderToStaticMarkup(h(InputField, {
    label: 'Телефон родителя',
    value: '+7 (999) 123-45-67',
    inputProps: {
      id: 'consultation-phone', type: 'tel', inputMode: 'tel', autoComplete: 'tel',
      'aria-invalid': true, 'aria-describedby': 'phone-error', required: true,
    },
  }));
  assert.match(html, /type="tel"/);
  assert.match(html, /inputMode="tel"/);
  assert.match(html, /autoComplete="tel"/);
  assert.match(html, /id="consultation-phone"/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /aria-describedby="phone-error"/);
  assert.match(html, /value="\+7 \(999\) 123-45-67"/);
});

test('empty unfocused consultation input immediately shows its parent label and phone mask', () => {
  const html = renderToStaticMarkup(h(InputField, {
    label: 'Телефон родителя',
    placeholder: '+7 (___) ___-__-__',
    alwaysShowLabel: true,
    value: '',
    inputProps: { type: 'tel' },
  }));
  assert.match(html, /data-testid="input-label">Телефон родителя<\/span>/);
  assert.match(html, /placeholder="\+7 \(___\) ___-__-__"/);
  assert.match(html, /value=""/);
  const component = readFileSync(new URL('../src/components/lectarium/CourseConsultation.tsx', import.meta.url), 'utf8');
  assert.match(component, /label="Телефон родителя"\s+alwaysShowLabel/);
});
