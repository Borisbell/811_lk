import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { CircleCheck } from 'lucide-react';
import { InputField, Surface } from '@uchi/ui-kit';
import { CourseButton } from './CourseButton';
import { formatConsultationPhone, normalizeConsultationPhone } from './consultationPhone';
import { optimizedImage } from './imageSources';

export function CourseConsultation() {
  const id = useId();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submitted) statusRef.current?.focus({ preventScroll: true });
  }, [submitted]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!normalizeConsultationPhone(phone)) {
      setError('Введите номер полностью: +7 и ещё 10 цифр.');
      formRef.current?.querySelector('input')?.focus({ preventScroll: true });
      return;
    }
    // Deliberately no requests or browser storage: the user chose a UI prototype.
    setPhone('');
    setError('');
    setSubmitted(true);
  }

  function reset() {
    setSubmitted(false);
    requestAnimationFrame(() => formRef.current?.querySelector('input')?.focus({ preventScroll: true }));
  }

  return (
    <Surface className={`cd-consult${submitted ? ' is-submitted' : ''}`} id="course-consultation" role="complementary" data-theme="light" aria-labelledby={`${id}-title`} style={{ backgroundColor: submitted ? 'var(--button-primary-background)' : 'var(--cd-lav)' }}>
      <div className="cd-consult-main" role={submitted ? 'status' : undefined} tabIndex={submitted ? -1 : undefined} ref={statusRef} data-testid={submitted ? 'consultation-result' : undefined}>
        {submitted ? (
          <CircleCheck className="cd-consult-art cd-consult-success-icon" size={96} aria-hidden="true" />
        ) : (
          <img className="cd-consult-art" src={optimizedImage(`${import.meta.env.BASE_URL}images/course-consultation-loupe.png`)} width={272} height={310} alt="" loading="lazy" decoding="async" />
        )}
        <div className="cd-consult-copy">
          <h3 id={`${id}-title`}>{submitted ? 'Спасибо за заявку!' : 'Нужна консультация?'}</h3>
          <p>{submitted ? 'Свяжемся с вами в ближайшее время.' : 'Подберём вариант подготовки вместе с методистом.'}</p>
        </div>
      </div>
      {submitted ? (
        <div className="cd-consult-edit">
          <CourseButton tone="primary" text="Изменить номер" onClick={reset} data-testid="button-consultation-edit" />
        </div>
      ) : (
        <form className="cd-consult-form" ref={formRef} onSubmit={submit} noValidate data-testid="form-consultation">
          <Surface className={`cd-consult-control${error ? ' has-error' : ''}`} style={{ backgroundColor: 'var(--p-white)' }}>
            <label className="sr-only" htmlFor={`${id}-phone`}>Телефон родителя</label>
            <InputField
              className="cd-consult-kit-field"
              label="Телефон родителя"
              alwaysShowLabel
              placeholder="+7 (___) ___-__-__"
              value={phone}
              onChange={(value) => { setPhone(formatConsultationPhone(value)); setError(''); }}
              inputProps={{
                id: `${id}-phone`,
                type: 'tel',
                inputMode: 'tel',
                autoComplete: 'tel',
                maxLength: 32,
                required: true,
                'aria-invalid': Boolean(error),
                'aria-describedby': error ? `${id}-error` : undefined,
              }}
            />
            <CourseButton tone="primary" text="Записаться" data-testid="button-consultation-submit" />
          </Surface>
          <p className="cd-consult-legal">
            Нажимая "Записаться", я соглашаюсь на передачу данных. Оставляя номер телефона, я принимаю{' '}
            <a href="https://static.uchi.ru/files/ultima_frontend/math_landing/modal/offert.pdf" target="_blank" rel="noreferrer">пользовательскую документацию</a>.
          </p>
          {error && <p className="cd-consult-error" id={`${id}-error`} role="alert">{error}</p>}
        </form>
      )}
    </Surface>
  );
}
