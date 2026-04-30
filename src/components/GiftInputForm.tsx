import { useEffect, useMemo, useRef, useState } from 'react';
import type { GiftRecord, PaymentMethod, Relation, Settings, Side } from '../types/gift';
import { PAYMENT_METHODS, RELATIONS, SIDES } from '../types/gift';
import { formatCurrency, formatNumber, padEnvelopeNo, parseCurrencyInput } from '../utils/formatCurrency';
import { getActiveRecords } from '../utils/envelope';
import { needsUnusualAmountConfirm, validateBeforeSave } from '../utils/validation';
import { AmountButtons } from './AmountButtons';
import { ConfirmDialog } from './ConfirmDialog';

type GiftInputFormProps = {
  records: GiftRecord[];
  settings: Settings;
  onSave: (draft: Omit<GiftRecord, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => { ok: true } | { ok: false; message: string };
  onSettingsChange: (settings: Settings) => void;
  onToast: (message: string) => void;
  onDuplicateName: (records: GiftRecord[], proceed: () => void) => void;
};

export function GiftInputForm({
  records,
  settings,
  onSave,
  onSettingsChange,
  onToast,
  onDuplicateName,
}: GiftInputFormProps) {
  const [name, setName] = useState('');
  const [side, setSide] = useState<Side>(settings.lastSide);
  const [relation, setRelation] = useState<Relation>(settings.lastRelation);
  const [amount, setAmount] = useState(0);
  const [amountText, setAmountText] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(settings.lastPaymentMethod);
  const [memo, setMemo] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [amountDialogOpen, setAmountDialogOpen] = useState(false);
  const [directAmountText, setDirectAmountText] = useState('');
  const [envelopeDialogOpen, setEnvelopeDialogOpen] = useState(false);
  const [envelopeText, setEnvelopeText] = useState(String(settings.currentEnvelopeNo));
  const [unusualDraft, setUnusualDraft] = useState<Omit<GiftRecord, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const saveLockRef = useRef(false);

  const duplicateNames = useMemo(
    () => getActiveRecords(records).filter((record) => record.name.trim() && record.name.trim() === name.trim()),
    [name, records],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('.modalBackdrop')) return;
      const target = event.target as HTMLElement | null;
      const isMemo = target?.tagName === 'TEXTAREA';
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        save('정상');
      }
      if (event.key === 'Enter' && !event.isComposing && !isMemo) {
        event.preventDefault();
        save('정상');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const setCurrentEnvelopeNo = (next: number) => {
    if (next < 1) return;
    onSettingsChange({ ...settings, currentEnvelopeNo: next });
  };

  const applyAmountText = (value: string) => {
    setAmountText(value);
    const parsed = parseCurrencyInput(value);
    setAmount(Number.isNaN(parsed) ? 0 : parsed);
  };

  const resetAfterSave = () => {
    setName('');
    setAmount(0);
    setAmountText('');
    setMemo('');
    if (!settings.keepPreviousSelections) {
      setSide('신랑 측');
      setRelation('친구');
      setPaymentMethod('현금');
    }
  };

  const commit = (draft: Omit<GiftRecord, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    if (saveLockRef.current) return;
    saveLockRef.current = true;
    setIsSaving(true);
    const result = onSave(draft);
    if (!result.ok) {
      setErrors([result.message]);
      saveLockRef.current = false;
      setIsSaving(false);
      return;
    }
    const now = new Date().toISOString();
    onSettingsChange({
      ...settings,
      currentEnvelopeNo: settings.currentEnvelopeNo + 1,
      lastSide: side,
      lastRelation: relation,
      lastPaymentMethod: paymentMethod,
      lastSavedAt: now,
    });
    onToast(`${padEnvelopeNo(draft.envelopeNo)}번 ${draft.name || '이름 미확인'} ${formatCurrency(draft.amount)} 저장 완료`);
    resetAfterSave();
    setErrors([]);
    window.setTimeout(() => {
      saveLockRef.current = false;
      setIsSaving(false);
    }, 500);
  };

  const save = (status: '정상' | '보류') => {
    if (saveLockRef.current) return;
    const draft = {
      envelopeNo: settings.currentEnvelopeNo,
      name: name.trim(),
      side,
      relation,
      amount,
      paymentMethod,
      status,
      memo: memo.trim(),
    };
    const nextErrors = validateBeforeSave(records, draft);
    setErrors(nextErrors);
    if (nextErrors.length > 0) return;

    const proceed = () => {
      if (needsUnusualAmountConfirm(amount)) {
        setUnusualDraft(draft);
        return;
      }
      commit(draft);
    };

    if (duplicateNames.length > 0) {
      onDuplicateName(duplicateNames, proceed);
      return;
    }
    proceed();
  };

  const applyDirectAmount = () => {
    const parsed = parseCurrencyInput(directAmountText);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setErrors(['금액을 올바르게 입력해주세요.']);
      return;
    }
    setAmount(parsed);
    setAmountText(formatNumber(parsed));
    setAmountDialogOpen(false);
  };

  const applyEnvelopeNo = () => {
    const next = Number(envelopeText.replace(/\D/g, ''));
    if (!Number.isInteger(next) || next <= 0) {
      setErrors(['봉투번호를 1 이상으로 입력해주세요.']);
      return;
    }
    setCurrentEnvelopeNo(next);
    setEnvelopeDialogOpen(false);
  };

  return (
    <section className="inputPanel">
      <div className="envelopeControl">
        <button className="button secondary" type="button" onClick={() => setCurrentEnvelopeNo(settings.currentEnvelopeNo - 1)}>
          이전 번호
        </button>
        <label>
          <span>봉투번호</span>
          <button
            className="envelopeEditButton"
            type="button"
            onClick={() => {
              setEnvelopeText(String(settings.currentEnvelopeNo));
              setEnvelopeDialogOpen(true);
            }}
          >
            {padEnvelopeNo(settings.currentEnvelopeNo)}
          </button>
        </label>
        <button className="button secondary" type="button" onClick={() => setCurrentEnvelopeNo(settings.currentEnvelopeNo + 1)}>
          다음 번호
        </button>
      </div>

      <label className="field">
        <span>이름</span>
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="하객 이름" autoFocus />
      </label>

      <fieldset className="choiceGroup">
        <legend>구분</legend>
        <div className="choiceRow">
          {SIDES.map((item) => (
            <button key={item} className={side === item ? 'choiceButton active' : 'choiceButton'} type="button" onClick={() => setSide(item)}>
              {item}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="choiceGroup">
        <legend>관계</legend>
        <div className="choiceRow">
          {RELATIONS.map((item) => (
            <button key={item} className={relation === item ? 'choiceButton active' : 'choiceButton'} type="button" onClick={() => setRelation(item)}>
              {item}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="choiceGroup">
        <legend>금액</legend>
        <AmountButtons
          value={amount}
          onSelect={(nextAmount) => {
            setAmount(nextAmount);
            setAmountText(formatNumber(nextAmount));
          }}
          onDirect={() => {
            setDirectAmountText(amountText);
            setAmountDialogOpen(true);
          }}
        />
        <input
          className="amountInput"
          inputMode="numeric"
          value={amountText}
          onChange={(event) => applyAmountText(event.target.value)}
          placeholder="직접 입력 금액"
        />
      </fieldset>

      <fieldset className="choiceGroup">
        <legend>전달방식</legend>
        <div className="choiceRow two">
          {PAYMENT_METHODS.map((item) => (
            <button
              key={item}
              className={paymentMethod === item ? 'choiceButton active' : 'choiceButton'}
              type="button"
              onClick={() => {
                setPaymentMethod(item);
                if (item === '계좌이체' && !memo.includes('계좌 확인 필요')) {
                  setMemo((current) => (current ? `${current} / 계좌 확인 필요` : '계좌 확인 필요'));
                }
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="field">
        <span>메모</span>
        <textarea value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="보류 사유 또는 확인 사항" />
      </label>

      <label className="checkLine">
        <input
          type="checkbox"
          checked={settings.keepPreviousSelections}
          onChange={(event) => onSettingsChange({ ...settings, keepPreviousSelections: event.target.checked })}
        />
        구분/관계/전달방식 직전 값 유지
      </label>

      {errors.length > 0 && (
        <div className="errorBox">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="stickyActions">
        <button className="button secondary large" type="button" disabled={isSaving} onClick={() => save('보류')}>
          보류 저장
        </button>
        <button className="button primary large" type="button" disabled={isSaving} onClick={() => save('정상')}>
          {isSaving ? '저장 중' : '저장'}
        </button>
      </div>

      {amountDialogOpen && (
        <div className="modalBackdrop" role="presentation">
          <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="amount-title">
            <h2 id="amount-title">금액 직접 입력</h2>
            <label className="field">
              <span>금액</span>
              <input
                inputMode="numeric"
                value={directAmountText}
                onChange={(event) => setDirectAmountText(event.target.value)}
                placeholder="100,000 또는 10만원"
                autoFocus
              />
            </label>
            <p className="previewText">
              적용 금액: {Number.isFinite(parseCurrencyInput(directAmountText)) ? formatCurrency(parseCurrencyInput(directAmountText)) : '확인 필요'}
            </p>
            <div className="dialogActions">
              <button className="button secondary" type="button" onClick={() => setAmountDialogOpen(false)}>
                취소
              </button>
              <button className="button primary" type="button" onClick={applyDirectAmount}>
                적용
              </button>
            </div>
          </section>
        </div>
      )}

      {envelopeDialogOpen && (
        <ConfirmDialog
          title="봉투번호 직접 수정"
          message="봉투번호를 직접 변경하면 순서가 꼬일 수 있습니다. 봉투에 적힌 번호와 앱 번호가 같은지 확인해주세요."
          confirmText="변경 적용"
          onCancel={() => setEnvelopeDialogOpen(false)}
          onConfirm={applyEnvelopeNo}
        >
          <label className="field">
            <span>새 봉투번호</span>
            <input inputMode="numeric" value={envelopeText} onChange={(event) => setEnvelopeText(event.target.value)} autoFocus />
          </label>
        </ConfirmDialog>
      )}

      {unusualDraft && (
        <ConfirmDialog
          title="일반적이지 않은 금액입니다."
          message="10,000원 미만 또는 1,000,000원 초과 금액입니다. 봉투 금액을 다시 확인한 뒤 저장해주세요."
          confirmText="그래도 저장"
          onCancel={() => setUnusualDraft(null)}
          onConfirm={() => {
            const draft = unusualDraft;
            setUnusualDraft(null);
            commit(draft);
          }}
        />
      )}
    </section>
  );
}
