import { Surface } from '@uchi/ui-kit';
import { ImpButton, ModalTitle } from './ImportedModal';

export function TextbookCard({ artwork, onOpen }: { artwork: string; onOpen: () => void }) {
  return (
    <section id="training-textbook" tabIndex={-1} aria-labelledby="h-training-textbook">
      <Surface className="lr-imp-textbook-card" data-testid="card-textbook">
        <div className="lr-imp-textbook-copy">
          <h2 id="h-training-textbook">Учебник</h2>
          <p className="lr-imp-quiet">Теория по школьным предметам: правила, формулы и примеры</p>
          <ImpButton variant="secondary" size="medium" text="Открыть учебник"
            data-testid="button-open-textbook" aria-haspopup="dialog" onClick={onOpen} />
        </div>
        <img src={artwork} alt="" />
      </Surface>
    </section>
  );
}

/** Reading view is separate from scored practice and never changes variant progress. */
export function TextbookBody() {
  return (
    <div className="lr-imp-textbook-reader">
      <ModalTitle>Учебник</ModalTitle>
      <p className="lr-imp-quiet">Математика · Площади фигур</p>
      <article>
        <h3 className="lr-imp-card-heading">Площадь прямоугольника</h3>
        <p>Чтобы найти площадь прямоугольника, умножь его длину на ширину.</p>
        <p><strong>S = a × b</strong>, где a и b — стороны прямоугольника.</p>
        <p>Например, если стороны равны 6 см и 8 см, то площадь равна 6 × 8 = 48 см².</p>
        <h3 className="lr-imp-card-heading">Площадь треугольника</h3>
        <p>Площадь треугольника равна половине произведения основания на проведённую к нему высоту: <strong>S = a × h / 2</strong>.</p>
        <p>Если основание равно 6 см, а высота — 4 см, площадь равна 6 × 4 / 2 = 12 см².</p>
      </article>
    </div>
  );
}
