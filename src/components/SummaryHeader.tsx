import type { AppSummary, Settings } from '../types/gift';
import { formatCurrency, formatTime, padEnvelopeNo } from '../utils/formatCurrency';

type SummaryHeaderProps = {
  summary: AppSummary;
  settings: Settings;
};

export function SummaryHeader({ summary, settings }: SummaryHeaderProps) {
  const inputSinceCsv = Math.max(0, summary.totalCount - settings.csvDownloadBaselineCount);
  return (
    <section className="summaryHeader">
      <div>
        <span className="eyebrow">총액</span>
        <strong>{formatCurrency(summary.totalAmount)}</strong>
      </div>
      <div>
        <span className="eyebrow">입력</span>
        <strong>{summary.totalCount}명</strong>
      </div>
      <div className="envelopeBadge">
        <span className="eyebrow">현재 봉투번호</span>
        <strong>{padEnvelopeNo(settings.currentEnvelopeNo)}</strong>
      </div>
      <p className="lastSaved">
        마지막 저장: {formatTime(settings.lastSavedAt)}
        {inputSinceCsv > 0 ? ` · 마지막 CSV 이후 ${inputSinceCsv}건 입력` : ' · CSV 백업 최신'}
      </p>
    </section>
  );
}
