import type { ClosingChecklist as Checklist } from '../types/gift';

const items: Array<{ key: keyof Checklist; label: string }> = [
  { key: 'envelopeCountChecked', label: '봉투 개수와 입력 건수 확인' },
  { key: 'actualCashChecked', label: '실제 현금 총액 확인' },
  { key: 'cashMatchesChecked', label: '앱 현금 총액과 실제 현금 총액 일치 확인' },
  { key: 'transferChecked', label: '계좌이체 항목 확인' },
  { key: 'missingChecked', label: '누락 봉투번호 없음 확인' },
  { key: 'duplicateChecked', label: '중복 봉투번호 없음 확인' },
  { key: 'pendingChecked', label: '보류 항목 없음 확인' },
  { key: 'csvDownloaded', label: 'CSV 백업 다운로드 완료' },
  { key: 'summaryChecked', label: '최종 요약 확인 완료' },
];

type ClosingChecklistProps = {
  checklist: Checklist;
  onChange: (checklist: Checklist) => void;
};

export function ClosingChecklist({ checklist, onChange }: ClosingChecklistProps) {
  const allChecked = items.every((item) => checklist[item.key]);
  return (
    <section className="sectionBlock">
      <div className="sectionTitle">
        <h2>마감 체크리스트</h2>
        <span>{allChecked ? '전체 확인' : '확인 필요'}</span>
      </div>
      <div className="checkList">
        {items.map((item) => (
          <label className="checkItem" key={item.key}>
            <input
              type="checkbox"
              checked={checklist[item.key]}
              onChange={(event) => onChange({ ...checklist, [item.key]: event.target.checked })}
            />
            {item.label}
          </label>
        ))}
      </div>
    </section>
  );
}
