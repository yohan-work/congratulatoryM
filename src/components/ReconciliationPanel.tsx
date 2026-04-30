import type { AppSummary, GiftRecord, Settings } from '../types/gift';
import { calculateCashCountTotal } from '../utils/calculations';
import { findDuplicateEnvelopeNumbers, findDuplicateNames, findMissingEnvelopeNumbers } from '../utils/envelope';
import { formatCurrency, padEnvelopeNo, parseCurrencyInput } from '../utils/formatCurrency';
import { CashCounter } from './CashCounter';
import { ClosingChecklist } from './ClosingChecklist';

type ReconciliationPanelProps = {
  records: GiftRecord[];
  summary: AppSummary;
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
};

export function ReconciliationPanel({ records, summary, settings, onSettingsChange }: ReconciliationPanelProps) {
  const missing = findMissingEnvelopeNumbers(records);
  const duplicates = findDuplicateEnvelopeNumbers(records);
  const duplicateNames = findDuplicateNames(records);
  const pending = summary.activeRecords.filter((record) => record.status === '보류');
  const countedCash = calculateCashCountTotal(settings.cashCounts);
  const actualCash = settings.cashCheckSource === 'manual' ? settings.manualCashAmount : countedCash;
  const cashDiff = actualCash - summary.cashAmount;
  const checklistComplete = Object.values(settings.checklist).every(Boolean);
  const blockers = [
    pending.length > 0 ? `보류 항목 ${pending.length}건` : '',
    missing.length > 0 ? `누락 봉투번호 ${missing.length}개` : '',
    duplicates.length > 0 ? `중복 봉투번호 ${duplicates.length}개` : '',
    cashDiff !== 0 ? `현금 차이 ${formatCurrency(Math.abs(cashDiff))}` : '',
    !checklistComplete ? '마감 체크리스트 미완료' : '',
  ].filter(Boolean);
  const closable = blockers.length === 0;

  const setActualCash = (value: string) => {
    const parsed = parseCurrencyInput(value);
    onSettingsChange({ ...settings, manualCashAmount: Number.isNaN(parsed) ? 0 : parsed, cashCheckSource: 'manual' });
  };

  return (
    <section className="pageStack">
      <div className={closable ? 'closingStatus ok' : 'closingStatus'}>
        <span>{closable ? '마감 가능' : '마감 불가'}</span>
        <strong>{closable ? '검산 조건을 모두 만족했습니다.' : blockers.join(' · ')}</strong>
      </div>

      <div className="metricGrid">
        <Metric label="총 입력 건수" value={`${summary.totalCount}건`} />
        <Metric label="총 금액" value={formatCurrency(summary.totalAmount)} />
        <Metric label="현금 총액" value={formatCurrency(summary.cashAmount)} />
        <Metric label="계좌이체 총액" value={formatCurrency(summary.transferAmount)} />
      </div>

      <section className="sectionBlock">
        <div className="sectionTitle">
          <h2>실제 현금 검산</h2>
          <span>차이 {formatCurrency(cashDiff)}</span>
        </div>
        <p className="muted">앱 기준 현금 총액: {formatCurrency(summary.cashAmount)}</p>
        <div className="sourceToggle" role="group" aria-label="현금 검산 기준">
          <button
            className={settings.cashCheckSource === 'manual' ? 'choiceButton active' : 'choiceButton'}
            type="button"
            onClick={() => onSettingsChange({ ...settings, cashCheckSource: 'manual' })}
          >
            직접 입력 기준
          </button>
          <button
            className={settings.cashCheckSource === 'cash-counter' ? 'choiceButton active' : 'choiceButton'}
            type="button"
            onClick={() => onSettingsChange({ ...settings, cashCheckSource: 'cash-counter' })}
          >
            금액권 카운트 기준
          </button>
        </div>
        <label className="field">
          <span>실제 현금 총액 입력</span>
          <input
            inputMode="numeric"
            value={settings.manualCashAmount ? settings.manualCashAmount.toLocaleString('ko-KR') : ''}
            onChange={(event) => setActualCash(event.target.value)}
            placeholder="실제로 센 현금 총액"
          />
        </label>
        <p className="muted">
          현재 비교 기준: {settings.cashCheckSource === 'manual' ? '직접 입력' : '금액권 카운트'} · 실제 현금 {formatCurrency(actualCash)}
        </p>
        {cashDiff !== 0 && <div className="warningBox">차이가 있습니다. 입력 금액 또는 실제 현금을 다시 확인해주세요.</div>}
      </section>

      <CashCounter
        counts={settings.cashCounts}
        onChange={(cashCounts) => onSettingsChange({ ...settings, cashCounts, cashCheckSource: 'cash-counter' })}
      />

      <IssueBlock title="누락 봉투번호" empty="누락 번호가 없습니다." items={missing.map((no) => padEnvelopeNo(no))} />
      <IssueBlock title="중복 봉투번호" empty="중복 번호가 없습니다." items={duplicates.map((no) => padEnvelopeNo(no))} strong />
      <IssueBlock title="보류 항목" empty="보류 항목이 없습니다." items={pending.map((record) => `${padEnvelopeNo(record.envelopeNo)} ${record.name || '이름 미확인'} · ${record.memo || '메모 없음'}`)} strong />
      <IssueBlock title="동일 이름 의심" empty="동일 이름 기록이 없습니다." items={duplicateNames.map((group) => `${group.name} ${group.records.length}건`)} />

      <ClosingChecklist checklist={settings.checklist} onChange={(checklist) => onSettingsChange({ ...settings, checklist })} />
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metricCard">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function IssueBlock({ title, empty, items, strong = false }: { title: string; empty: string; items: string[]; strong?: boolean }) {
  return (
    <section className={strong && items.length > 0 ? 'sectionBlock issue' : 'sectionBlock'}>
      <div className="sectionTitle">
        <h2>{title}</h2>
        <span>{items.length}건</span>
      </div>
      {items.length === 0 ? <p className="emptyText">{empty}</p> : <div className="pillList">{items.map((item) => <span key={item}>{item}</span>)}</div>}
    </section>
  );
}
