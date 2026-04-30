import type { AuditLog, GiftRecord, Settings } from '../types/gift';
import { getActiveRecords } from './envelope';

const BOM = '\uFEFF';

function escapeCsv(value: unknown): string {
  const text = value == null ? '' : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toCsv(rows: unknown[][]): string {
  return BOM + rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
}

function formatCsvDateTime(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
}

export function exportToCSV(records: GiftRecord[]): string {
  const header = ['봉투번호', '이름', '구분', '관계', '금액', '금액표시', '전달방식', '상태', '메모', '입력시간', '수정시간'];
  const rows = getActiveRecords(records)
    .slice()
    .sort((a, b) => a.envelopeNo - b.envelopeNo)
    .map((record) => [
      record.envelopeNo,
      record.name,
      record.side,
      record.relation,
      record.amount,
      `${record.amount.toLocaleString('ko-KR')}원`,
      record.paymentMethod,
      record.status,
      record.memo,
      formatCsvDateTime(record.createdAt),
      formatCsvDateTime(record.updatedAt),
    ]);
  return toCsv([header, ...rows]);
}

export function exportDeletedToCSV(records: GiftRecord[]): string {
  const header = ['봉투번호', '이름', '구분', '관계', '금액', '전달방식', '상태', '메모', '입력시간', '수정시간', '삭제시간'];
  const rows = records
    .filter((record) => record.deletedAt)
    .map((record) => [
      record.envelopeNo,
      record.name,
      record.side,
      record.relation,
      record.amount,
      record.paymentMethod,
      record.status,
      record.memo,
      formatCsvDateTime(record.createdAt),
      formatCsvDateTime(record.updatedAt),
      formatCsvDateTime(record.deletedAt),
    ]);
  return toCsv([header, ...rows]);
}

export function makeJsonBackup(records: GiftRecord[], settings: Settings, auditLogs: AuditLog[]): string {
  return JSON.stringify({ records, settings, auditLogs, exportedAt: new Date().toISOString() }, null, 2);
}

export function downloadText(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function timestampForFile(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}
