import { Surface } from '@uchi/ui-kit';
import { ImpButton } from '../imported/ImportedModal';

export function SuccessView({ instructionEmail, contactPhone, onCabinet }: { instructionEmail?: string; contactPhone?: string; onCabinet: () => void }) {
  const steps = [
    { title: 'Сначала — звонок тьютора', text: `Позвоним${contactPhone ? ` на ${contactPhone}` : ' по указанному телефону'}, расскажем о платформе и поможем начать обучение.` },
    { title: 'Затем — инструкция на почту', text: `После звонка отправим инструкцию для входа в Лектариум на ${instructionEmail || 'почту, указанную при оформлении'}.` },
  ];
  return <section className="lr-co-thanks" data-testid="status-purchase-success" aria-labelledby="co-success-title">
    <p className="lr-co-success-status">Оплата прошла успешно!</p>
    <h1 id="co-success-title">Свяжемся в течение 24 часов</h1>
    <Surface className="lr-co-steps">
      <ol>
        {steps.map((step, index) => (
          <li key={step.title} data-testid={`step-success-${index + 1}`}>
            <span className="lr-co-num" aria-hidden="true">{index + 1}</span>
            <div><h2>{step.title}</h2><p>{step.text}</p></div>
          </li>
        ))}
      </ol>
    </Surface>
    <div className="lr-co-wide"><ImpButton text="Вернуться в личный кабинет" variant="brand" fullWidth onClick={onCabinet} data-testid="button-back-to-cabinet" /></div>
  </section>;
}
