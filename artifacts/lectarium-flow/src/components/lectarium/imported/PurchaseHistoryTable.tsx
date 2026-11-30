import type { ReactNode } from 'react';
import type { PurchaseMetadata } from '../prototypeState';
import { purchaseDetailFields } from './PurchaseDetails';

export type PurchaseHistoryRow = {
  id: string;
  title: string;
  planName?: string;
  description?: string;
  note?: string;
  purchase: PurchaseMetadata;
  infoAction?: ReactNode;
  action: ReactNode;
};

export function PurchaseHistoryTable({ rows, label = 'История покупок' }: { rows: PurchaseHistoryRow[]; label?: string }) {
  return (
    <table className="lr-imp-purchase-table" aria-label={label} data-testid="list-purchases">
      <colgroup>
        <col className="lr-imp-purchase-name-col" />
        <col className="lr-imp-purchase-access-col" />
        <col className="lr-imp-purchase-payment-col" />
        <col className="lr-imp-purchase-action-col" />
      </colgroup>
      <thead><tr>
        <th scope="col">Покупка</th>
        <th scope="col">Доступ</th>
        <th scope="col">Оплата</th>
        <th scope="col">Автопродление</th>
      </tr></thead>
      <tbody>
        {rows.map(row => {
          const [period, end, renewal, amount, paidDate] = purchaseDetailFields(row.purchase);
          return (
          <tr key={row.id} data-testid={row.id}>
            <th scope="row">
              <span className="lr-imp-purchase-name">{row.title}</span>
              {row.planName && <span className="lr-imp-purchase-note">Тариф: {row.planName}</span>}
              {row.description && <span className="lr-imp-purchase-note">{row.description}</span>}
              {row.note && <span className="lr-imp-purchase-note">{row.note}</span>}
              {row.infoAction && <div className="lr-imp-purchase-info-action">{row.infoAction}</div>}
            </th>
            <td data-label="Доступ">
              <span className="lr-imp-purchase-value">{row.purchase.accessPeriod ? `На ${period[1]}` : 'Период не указан'}</span>
              <span className="lr-imp-purchase-secondary">{row.purchase.accessEndsAt ? `До ${end[1]}` : end[1]}</span>
            </td>
            <td data-label="Оплата">
              <span className="lr-imp-purchase-value">{amount[1]}</span>
              <span className="lr-imp-purchase-secondary" aria-label={`Дата оплаты: ${paidDate[1]}`}>{paidDate[1]}</span>
            </td>
            <td data-label="Автопродление" className="lr-imp-purchase-table-action">
              <span className="lr-imp-purchase-value">{renewal[1]}</span>
              {row.action && <div className="lr-imp-purchase-renewal-action">{row.action}</div>}
            </td>
          </tr>
          );
        })}
      </tbody>
    </table>
  );
}
