import { useMemo, useState } from 'react';
import type { AuditLog, GiftRecord } from '../types/gift';
import { getNextEnvelopeNo } from '../utils/envelope';
import {
  loadAuditLogsFromStorage,
  loadRecordsFromStorage,
  saveAuditLogsToStorage,
  saveRecordsToStorage,
} from '../utils/storage';
import { isEnvelopeNoUsed } from '../utils/envelope';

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

  const addRecord = (
    draft: Omit<GiftRecord, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>,
  ): { ok: true; record: GiftRecord } | { ok: false; message: string } => {
    const latestRecords = loadRecordsFromStorage().records;
    const latestLogs = loadAuditLogsFromStorage();
    if (isEnvelopeNoUsed(latestRecords, draft.envelopeNo)) {
      setRecords(latestRecords);
      setAuditLogs(latestLogs);
      return { ok: false, message: '이미 저장된 봉투번호입니다. 최근 입력 또는 목록을 확인해주세요.' };
    }
    const now = new Date().toISOString();
    const record: GiftRecord = { ...draft, id: createId(), createdAt: now, updatedAt: now, deletedAt: null };
    persist([...latestRecords, record], [...latestLogs, logEntry(record.id, 'CREATE', undefined, record)]);
    return { ok: true, record };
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

  const restoreRecord = (recordId: string): { ok: true } | { ok: false; message: string } => {
    const before = records.find((record) => record.id === recordId);
    if (!before) return { ok: false, message: '복구할 기록을 찾을 수 없습니다.' };
    if (isEnvelopeNoUsed(records, before.envelopeNo, before.id)) {
      const used = records.find((record) => !record.deletedAt && record.envelopeNo === before.envelopeNo);
      return {
        ok: false,
        message: `${before.envelopeNo}번은 이미 ${used?.name || '다른 기록'}에 사용 중입니다. 복구할 수 없습니다.`,
      };
    }
    const after: GiftRecord = { ...before, deletedAt: null, updatedAt: new Date().toISOString() };
    const nextRecords = records.map((record) => (record.id === recordId ? after : record));
    persist(nextRecords, [...auditLogs, logEntry(recordId, 'RESTORE', before, after)]);
    return { ok: true };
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
