export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return '0원';
  return `${Math.round(amount).toLocaleString('ko-KR')}원`;
}

export function formatNumber(amount: number): string {
  if (!Number.isFinite(amount)) return '';
  return Math.round(amount).toLocaleString('ko-KR');
}

export function parseCurrencyInput(value: string): number {
  const raw = value.trim();
  if (!raw) return NaN;

  const normalized = raw.replace(/,/g, '').replace(/\s/g, '');
  const manMatch = normalized.match(/^(\d+(?:\.\d+)?)만원$/);
  if (manMatch) return Math.round(Number(manMatch[1]) * 10000);

  const wonRemoved = normalized.replace(/원/g, '');
  if (!/^\d+$/.test(wonRemoved)) return NaN;
  return Number(wonRemoved);
}

export function padEnvelopeNo(no: number): string {
  return String(no).padStart(3, '0');
}

export function formatTime(iso?: string): string {
  if (!iso) return '-';
  return new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '-';
  return new Intl.DateTimeFormat('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}
