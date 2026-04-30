import type { AppSummary, AuditLog, GiftRecord, Settings, SummaryBucket } from '../types/gift';
import { RELATIONS, SIDES } from '../types/gift';
import { calculateCashCountTotal } from '../utils/calculations';
import { downloadText, exportDeletedToCSV, exportToCSV, makeJsonBackup, timestampForFile } from '../utils/csv';
import { findDuplicateEnvelopeNumbers, findMissingEnvelopeNumbers } from '../utils/envelope';
import { formatCurrency } from '../utils/formatCurrency';
import { ConfirmDialog } from './ConfirmDialog';
import { useState } from 'react';

type SummaryPanelProps = {
  records: GiftRecord[];
  settings: Settings;
  auditLogs: AuditLog[];
  summary: AppSummary;
  onCsvDownloaded: () => void;
  onResetAll: () => void;
};

export function SummaryPanel({ records, settings, auditLogs, summary, onCsvDownloaded, onResetAll }: SummaryPanelProps) {
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetText, setResetText] = useState('');
  const missing = findMissingEnvelopeNumbers(records);
  const duplicates = findDuplicateEnvelopeNumbers(records);
  const countedCash = calculateCashCountTotal(settings.cashCounts);
  const actualCash = settings.cashCheckSource === 'manual' ? settings.manualCashAmount : countedCash;
  const cashDiff = actualCash - summary.cashAmount;
  const inputSinceCsv = Math.max(0, summary.totalCount - settings.csvDownloadBaselineCount);

  const downloadCsv = () => {
    downloadText(`wedding-gift-list-${timestampForFile()}.csv`, exportToCSV(records), 'text/csv;charset=utf-8');
    onCsvDownloaded();
  };

  const downloadDeleted = () => {
    downloadText(`wedding-gift-deleted-${timestampForFile()}.csv`, exportDeletedToCSV(records), 'text/csv;charset=utf-8');
  };

  const downloadJson = () => {
    downloadText(`wedding-gift-backup-${timestampForFile()}.json`, makeJsonBackup(records, settings, auditLogs), 'application/json;charset=utf-8');
  };

  return (
    <section className="pageStack">
      <div className="metricGrid">
        <Metric label="총 입력 인원" value={`${summary.totalCount}명`} />
        <Metric label="총 축의금" value={formatCurrency(summary.totalAmount)} />
        <Metric label="현금 총액" value={formatCurrency(summary.cashAmount)} />
        <Metric label="계좌이체 총액" value={formatCurrency(summary.transferAmount)} />
        <Metric label="평균 축의금" value={formatCurrency(summary.averageAmount)} />
        <Metric label="보류 항목" value={`${summary.pendingCount}건`} />
        <Metric label="누락 번호" value={`${missing.length}개`} />
        <Metric label="중복 번호" value={`${duplicates.length}개`} />
        <Metric label="검산 차이" value={formatCurrency(cashDiff)} />
      </div>

      <section className="sectionBlock">
        <div className="sectionTitle"><h2>구분별 요약</h2></div>
        <SummaryTable rows={SIDES.map((side) => [side, summary.bySide[side]])} />
      </section>

      <section className="sectionBlock">
        <div className="sectionTitle"><h2>관계별 요약</h2></div>
        <SummaryTable rows={RELATIONS.map((relation) => [relation, summary.byRelation[relation]])} />
      </section>

      <section className="sectionBlock">
        <div className="sectionTitle"><h2>금액대별 요약</h2></div>
        <SummaryTable rows={Object.entries(summary.byAmountRange)} />
      </section>

      <section className="sectionBlock noPrint">
        <div className="sectionTitle">
          <h2>다운로드</h2>
          <span>마지막 CSV 이후 {inputSinceCsv}건 입력</span>
        </div>
        {inputSinceCsv > 0 && <p className="backupNotice">CSV 백업 이후 새 기록이 {inputSinceCsv}건 있습니다. 중간 백업을 권장합니다.</p>}
        <div className="downloadGrid">
          <button className="button primary" type="button" onClick={downloadCsv}>CSV 다운로드</button>
          <button className="button secondary" type="button" onClick={downloadJson}>JSON 백업 다운로드</button>
          <button className="button secondary" type="button" onClick={downloadDeleted}>삭제 기록 CSV</button>
          <button className="button secondary" type="button" onClick={() => window.print()}>인쇄용 요약 출력</button>
        </div>
      </section>

      <section className="sectionBlock danger noPrint">
        <div className="sectionTitle">
          <h2>데이터 초기화</h2>
          <span>강한 확인 필요</span>
        </div>
        <p className="muted">삭제 전 JSON 백업을 다운로드하세요. 초기화 후에는 현재 브라우저 저장 데이터가 비워집니다.</p>
        <button className="button ghost" type="button" onClick={() => setResetDialogOpen(true)}>전체 데이터 삭제</button>
      </section>

      {resetDialogOpen && (
        <ConfirmDialog
          title="전체 데이터를 삭제할까요?"
          message="삭제 전 JSON 백업 다운로드를 강하게 권장합니다. 계속하려면 아래 입력칸에 전체삭제를 정확히 입력해주세요."
          confirmText="전체 삭제"
          onCancel={() => {
            setResetDialogOpen(false);
            setResetText('');
          }}
          onConfirm={() => {
            if (resetText !== '전체삭제') return;
            setResetDialogOpen(false);
            setResetText('');
            onResetAll();
          }}
        >
          <label className="field">
            <span>확인 문구</span>
            <input value={resetText} onChange={(event) => setResetText(event.target.value)} placeholder="전체삭제" autoFocus />
          </label>
          {resetText && resetText !== '전체삭제' && <div className="warningBox">전체삭제를 정확히 입력해야 삭제할 수 있습니다.</div>}
        </ConfirmDialog>
      )}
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

function SummaryTable({ rows }: { rows: Array<[string, SummaryBucket]> }) {
  return (
    <div className="summaryTable">
      {rows.map(([label, bucket]) => (
        <div className="summaryRow" key={label}>
          <strong>{label}</strong>
          <span>{bucket.count}명</span>
          <span>{formatCurrency(bucket.total)}</span>
          <span>평균 {formatCurrency(bucket.average)}</span>
        </div>
      ))}
    </div>
  );
}
