import { useMemo, useState } from 'react';
import type { AuditLog, GiftRecord } from '../types/gift';
import { getNextEnvelopeNo } from '../utils/envelope';
import {
  loadAuditLogsFromStorage,
  loadRecordsFromStorage,
  saveAuditLogsToStorage,
  saveRecordsToStorage,
} from '../utils/storage';

function createId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function logEntry(recordId: string, action: AuditLog['action'], before?: unknown, after?: unknown): AuditLog {
  return { id: createId(), recordId, action, before, after, createdAt: new Date().toISOString() };
}

export function useGiftRecords() {
  const initial = useMemo(() => loadRecordsFromStorage(), []);
  const [records, setRecords] = useState<GiftRecord[]>(initial.records);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => loadAuditLogsFromStorage());
  const [storageNotice, setStorageNotice] = useState(
    initial.recovered
      ? '저장 데이터가 손상되어 백업 데이터로 복구했습니다.'
      : initial.error
        ? '저장 데이터를 읽을 수 없습니다. 백업도 없어 빈 상태로 시작합니다.'
        : '',
  );

  const persist = (nextRecords: GiftRecord[], nextLogs: AuditLog[]) => {
    setRecords(nextRecords);
    setAuditLogs(nextLogs);
    saveRecordsToStorage(nextRecords);
    saveAuditLogsToStorage(nextLogs);
  };

  const addRecord = (draft: Omit<GiftRecord, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): GiftRecord => {
    const now = new Date().toISOString();
    const record: GiftRecord = { ...draft, id: createId(), createdAt: now, updatedAt: now, deletedAt: null };
    persist([...records, record], [...auditLogs, logEntry(record.id, 'CREATE', undefined, record)]);
    return record;
  };

  const updateRecord = (recordId: string, patch: Partial<Omit<GiftRecord, 'id' | 'createdAt'>>): void => {
    const before = records.find((record) => record.id === recordId);
    if (!before) return;
    const after: GiftRecord = { ...before, ...patch, updatedAt: new Date().toISOString() };
    const nextRecords = records.map((record) => (record.id === recordId ? after : record));
    persist(nextRecords, [...auditLogs, logEntry(recordId, 'UPDATE', before, after)]);
  };

  const deleteRecord = (recordId: string): void => {
    const before = records.find((record) => record.id === recordId);
    if (!before) return;
    const after: GiftRecord = { ...before, deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    const nextRecords = records.map((record) => (record.id === recordId ? after : record));
    persist(nextRecords, [...auditLogs, logEntry(recordId, 'DELETE', before, after)]);
  };

  const restoreRecord = (recordId: string): void => {
    const before = records.find((record) => record.id === recordId);
    if (!before) return;
    const after: GiftRecord = { ...before, deletedAt: null, updatedAt: new Date().toISOString() };
    const nextRecords = records.map((record) => (record.id === recordId ? after : record));
    persist(nextRecords, [...auditLogs, logEntry(recordId, 'RESTORE', before, after)]);
  };

  const replaceAll = (nextRecords: GiftRecord[], nextLogs: AuditLog[]) => {
    persist(nextRecords, nextLogs);
  };

  const nextEnvelopeNo = getNextEnvelopeNo(records);

  return {
    records,
    auditLogs,
    storageNotice,
    setStorageNotice,
    addRecord,
    updateRecord,
    deleteRecord,
    restoreRecord,
    replaceAll,
    nextEnvelopeNo,
  };
}
