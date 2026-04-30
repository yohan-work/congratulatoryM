import type { AuditLog, CashCounts, ClosingChecklist, GiftRecord, Settings } from '../types/gift';

export const STORAGE_KEYS = {
  records: 'wedding-gift-records',
  backup: 'wedding-gift-records-backup',
  settings: 'wedding-gift-settings',
  auditLogs: 'wedding-gift-audit-logs',
} as const;

const defaultCashCounts: CashCounts = {
  count50000: 0,
  count10000: 0,
  count5000: 0,
  count1000: 0,
  count500: 0,
  count100: 0,
};

const defaultChecklist: ClosingChecklist = {
  envelopeCountChecked: false,
  actualCashChecked: false,
  cashMatchesChecked: false,
  transferChecked: false,
  missingChecked: false,
  duplicateChecked: false,
  pendingChecked: false,
  csvDownloaded: false,
  summaryChecked: false,
};

export const defaultSettings: Settings = {
  currentEnvelopeNo: 1,
  keepPreviousSelections: true,
  lastSide: '신랑 측',
  lastRelation: '친구',
  lastPaymentMethod: '현금',
  manualCashAmount: 0,
  cashCheckSource: 'manual',
  csvDownloadBaselineCount: 0,
  cashCounts: defaultCashCounts,
  checklist: defaultChecklist,
};

function safeParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function loadRecordsFromStorage(): { records: GiftRecord[]; recovered: boolean; error: boolean } {
  const records = safeParse<GiftRecord[]>(localStorage.getItem(STORAGE_KEYS.records));
  if (Array.isArray(records)) return { records, recovered: false, error: false };

  const backup = safeParse<GiftRecord[]>(localStorage.getItem(STORAGE_KEYS.backup));
  if (Array.isArray(backup)) {
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(backup));
    return { records: backup, recovered: true, error: false };
  }

  return { records: [], recovered: false, error: Boolean(localStorage.getItem(STORAGE_KEYS.records)) };
}

export function saveRecordsToStorage(records: GiftRecord[]): void {
  const payload = JSON.stringify(records);
  localStorage.setItem(STORAGE_KEYS.records, payload);
  localStorage.setItem(STORAGE_KEYS.backup, payload);
}

export function loadAuditLogsFromStorage(): AuditLog[] {
  const logs = safeParse<AuditLog[]>(localStorage.getItem(STORAGE_KEYS.auditLogs));
  return Array.isArray(logs) ? logs : [];
}

export function saveAuditLogsToStorage(logs: AuditLog[]): void {
  localStorage.setItem(STORAGE_KEYS.auditLogs, JSON.stringify(logs));
}

export function loadSettingsFromStorage(): Settings {
  const settings = safeParse<Partial<Settings> & { actualCashAmount?: number }>(localStorage.getItem(STORAGE_KEYS.settings));
  return {
    ...defaultSettings,
    ...settings,
    manualCashAmount: settings?.manualCashAmount ?? settings?.actualCashAmount ?? defaultSettings.manualCashAmount,
    cashCheckSource: settings?.cashCheckSource ?? defaultSettings.cashCheckSource,
    csvDownloadBaselineCount: settings?.csvDownloadBaselineCount ?? defaultSettings.csvDownloadBaselineCount,
    cashCounts: { ...defaultSettings.cashCounts, ...(settings?.cashCounts ?? {}) },
    checklist: { ...defaultSettings.checklist, ...(settings?.checklist ?? {}) },
  };
}

export function saveSettingsToStorage(settings: Settings): void {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export function clearAllStorage(): void {
  localStorage.removeItem(STORAGE_KEYS.records);
  localStorage.removeItem(STORAGE_KEYS.backup);
  localStorage.removeItem(STORAGE_KEYS.settings);
  localStorage.removeItem(STORAGE_KEYS.auditLogs);
}
