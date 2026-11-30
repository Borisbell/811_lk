import { CourseButton } from './CourseButton';

const outcomes = [
  'Будешь знать всю программу ЕГЭ, а не отдельные темы',
  'Разберёшь типы экзаменационных задач и научишься применять теорию',
  'Если застрянешь или выпадешь из темпа — поможем вернуться к подготовке',
  'Будешь готовиться с ребятами, которые тоже хотят хорошо сдать экзамен',
  'Получишь конспекты и задания для самостоятельной практики и повторения',
  'Сможешь увереннее решать задачи и планировать поступление',
];

export function CourseOutcomes({ texts }: { texts?: string[] }) {
  const items = texts ?? outcomes;
  function choosePreparation() {
    const plans = document.getElementById('lr-plans');
    plans?.focus({ preventScroll: true });
    plans?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  return (
    <section className="cd-outcomes" aria-labelledby="course-outcomes-title" data-testid="section-course-outcomes">
      <div className="cd-outcomes-copy">
        <h2 className="cd-h2" id="course-outcomes-title">
          Вот что ты <span className="lr-name-highlight cd-outcomes-highlight">сможешь</span> после&nbsp;курса
        </h2>
        <CourseButton text="Начать подготовку" onClick={choosePreparation} data-testid="button-course-outcomes-start" />
      </div>
      <ul className="cd-outcomes-list">
        {items.map((text) => (
          <li key={text}>
            <img className="cd-outcomes-icon" src={`${import.meta.env.BASE_URL}images/course-outcome-check.png`} width={36} height={37} alt="" aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
