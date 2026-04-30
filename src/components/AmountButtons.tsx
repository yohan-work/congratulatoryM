import { formatCurrency } from '../utils/formatCurrency';

const amounts = [30000, 50000, 70000, 100000, 150000, 200000, 300000, 500000, 1000000];

type AmountButtonsProps = {
  value: number;
  onSelect: (amount: number) => void;
  onDirect: () => void;
};

export function AmountButtons({ value, onSelect, onDirect }: AmountButtonsProps) {
  return (
    <div className="amountGrid">
      {amounts.map((amount) => (
        <button
          key={amount}
          className={value === amount ? 'choiceButton active' : 'choiceButton'}
          type="button"
          onClick={() => onSelect(amount)}
        >
          {formatCurrency(amount)}
        </button>
      ))}
      <button className="choiceButton" type="button" onClick={onDirect}>
        직접입력
      </button>
    </div>
  );
}
