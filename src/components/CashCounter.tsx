import type { CashCounts } from '../types/gift';
import { calculateCashCountTotal } from '../utils/calculations';
import { formatCurrency } from '../utils/formatCurrency';

const rows: Array<{ key: keyof CashCounts; label: string; value: number }> = [
  { key: 'count50000', label: '50,000원권', value: 50000 },
  { key: 'count10000', label: '10,000원권', value: 10000 },
  { key: 'count5000', label: '5,000원권', value: 5000 },
  { key: 'count1000', label: '1,000원권', value: 1000 },
  { key: 'count500', label: '500원', value: 500 },
  { key: 'count100', label: '100원', value: 100 },
];

type CashCounterProps = {
  counts: CashCounts;
  onChange: (counts: CashCounts) => void;
};

export function CashCounter({ counts, onChange }: CashCounterProps) {
  const total = calculateCashCountTotal(counts);
  return (
    <section className="sectionBlock">
      <div className="sectionTitle">
        <h2>금액권별 현금 카운트</h2>
        <strong>{formatCurrency(total)}</strong>
      </div>
      <div className="cashRows">
        {rows.map((row) => (
          <label className="cashRow" key={row.key}>
            <span>{row.label}</span>
            <input
              inputMode="numeric"
              value={counts[row.key] || ''}
              onChange={(event) => onChange({ ...counts, [row.key]: Number(event.target.value.replace(/\D/g, '')) })}
              placeholder="0"
            />
            <strong>{formatCurrency((counts[row.key] || 0) * row.value)}</strong>
          </label>
        ))}
      </div>
    </section>
  );
}
