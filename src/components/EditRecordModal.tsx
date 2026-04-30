import { useState } from 'react';
import type { GiftRecord, PaymentMethod, RecordStatus, Relation, Side } from '../types/gift';
import { PAYMENT_METHODS, RELATIONS, SIDES, STATUSES } from '../types/gift';
import { formatNumber, parseCurrencyInput, padEnvelopeNo } from '../utils/formatCurrency';

type EditRecordModalProps = {
  record: GiftRecord;
  onClose: () => void;
  onSave: (patch: Partial<Omit<GiftRecord, 'id' | 'createdAt'>>) => void;
};

export function EditRecordModal({ record, onClose, onSave }: EditRecordModalProps) {
  const [name, setName] = useState(record.name);
  const [side, setSide] = useState<Side>(record.side);
  const [relation, setRelation] = useState<Relation>(record.relation);
  const [amountText, setAmountText] = useState(formatNumber(record.amount));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(record.paymentMethod);
  const [status, setStatus] = useState<RecordStatus>(record.status);
  const [memo, setMemo] = useState(record.memo);
  const [error, setError] = useState('');

  const save = () => {
    const amount = parseCurrencyInput(amountText);
    if (status === '정상' && !name.trim()) {
      setError('이름을 입력해주세요. 이름을 모르면 상태를 보류로 바꿔주세요.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('금액을 올바르게 입력해주세요.');
      return;
    }
    onSave({ name: name.trim(), side, relation, amount, paymentMethod, status, memo: memo.trim() });
    onClose();
  };

  return (
    <div className="modalBackdrop" role="presentation">
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-title">
        <div className="modalHeader">
          <div>
            <span className="eyebrow">봉투번호 {padEnvelopeNo(record.envelopeNo)}</span>
            <h2 id="edit-title">기록 수정</h2>
          </div>
          <button className="textButton" type="button" onClick={onClose}>
            닫기
          </button>
        </div>
        <label className="field">
          <span>이름</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field">
          <span>금액</span>
          <input inputMode="numeric" value={amountText} onChange={(event) => setAmountText(event.target.value)} />
        </label>
        <div className="editGrid">
          <SelectGroup label="구분" value={side} values={SIDES} onChange={(value) => setSide(value as Side)} />
          <SelectGroup label="관계" value={relation} values={RELATIONS} onChange={(value) => setRelation(value as Relation)} />
          <SelectGroup label="전달방식" value={paymentMethod} values={PAYMENT_METHODS} onChange={(value) => setPaymentMethod(value as PaymentMethod)} />
          <SelectGroup label="상태" value={status} values={STATUSES} onChange={(value) => setStatus(value as RecordStatus)} />
        </div>
        <label className="field">
          <span>메모</span>
          <textarea value={memo} onChange={(event) => setMemo(event.target.value)} />
        </label>
        {error && <div className="errorBox"><p>{error}</p></div>}
        <div className="dialogActions">
          <button className="button secondary" type="button" onClick={onClose}>
            취소
          </button>
          <button className="button primary" type="button" onClick={save}>
            수정 저장
          </button>
        </div>
      </section>
    </div>
  );
}

function SelectGroup({
  label,
  value,
  values,
  onChange,
}: {
  label: string;
  value: string;
  values: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="choiceGroup compact">
      <legend>{label}</legend>
      <div className="modalChoiceRow">
        {values.map((item) => (
          <button key={item} className={value === item ? 'choiceButton modalChoice active' : 'choiceButton modalChoice'} type="button" onClick={() => onChange(item)}>
            {item}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
