import { useEffect, useMemo, useState } from 'react';
import { EditRecordModal } from './components/EditRecordModal';
import { GiftInputForm } from './components/GiftInputForm';
import { Layout } from './components/Layout';
import { RecentRecords } from './components/RecentRecords';
import { ReconciliationPanel } from './components/ReconciliationPanel';
import { RecordList } from './components/RecordList';
import { SummaryHeader } from './components/SummaryHeader';
import { SummaryPanel } from './components/SummaryPanel';
import { Toast } from './components/Toast';
import { ConfirmDialog } from './components/ConfirmDialog';
import type { GiftRecord } from './types/gift';
import { calculateSummary } from './utils/calculations';
import { clearAllStorage } from './utils/storage';
import { getActiveRecords } from './utils/envelope';
import type { TabKey } from './components/TabNavigation';
import { useGiftRecords } from './hooks/useGiftRecords';
import { useSettings } from './hooks/useSettings';

type DuplicateNameState = {
  records: GiftRecord[];
  proceed: () => void;
} | null;

export default function App() {
  const {
    records,
    auditLogs,
    storageNotice,
    setStorageNotice,
    addRecord,
    updateRecord,
    deleteRecord,
    restoreRecord,
    replaceAll,
  } = useGiftRecords();
  const { settings, updateSettings, resetSettings } = useSettings();
  const [activeTab, setActiveTab] = useState<TabKey>('input');
  const [toast, setToast] = useState('');
  const [editingRecord, setEditingRecord] = useState<GiftRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GiftRecord | null>(null);
  const [duplicateNameState, setDuplicateNameState] = useState<DuplicateNameState>(null);
  const [searchFocusToken, setSearchFocusToken] = useState(0);

  const summary = useMemo(() => calculateSummary(records), [records]);
  const recentRecords = useMemo(
    () => getActiveRecords(records).slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5),
    [records],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (storageNotice) setToast(storageNotice);
  }, [storageNotice]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        setActiveTab('list');
        setSearchFocusToken((value) => value + 1);
      }
      if (event.key === 'Escape') {
        setEditingRecord(null);
        setDeleteTarget(null);
        setDuplicateNameState(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSave = (draft: Omit<GiftRecord, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const result = addRecord(draft);
    if (!result.ok) return result;
    const nextCount = summary.totalCount + 1;
    if (nextCount > 0 && nextCount % 20 === 0) {
      window.setTimeout(() => setToast('20건이 추가되었습니다. 중간 CSV 백업을 다운로드해주세요.'), 100);
    }
    return { ok: true as const };
  };

  const handleCsvDownloaded = () => {
    updateSettings((current) => ({
      ...current,
      csvDownloadBaselineCount: summary.totalCount,
      checklist: { ...current.checklist, csvDownloaded: true },
    }));
    setToast('CSV 다운로드가 완료되었습니다.');
  };

  const resetAll = () => {
    clearAllStorage();
    replaceAll([], []);
    resetSettings();
    setToast('전체 데이터가 초기화되었습니다.');
    setActiveTab('input');
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <SummaryHeader summary={summary} settings={settings} />

      {activeTab === 'input' && (
        <div className="pageStack">
          <GiftInputForm
            records={records}
            settings={settings}
            onSave={handleSave}
            onSettingsChange={updateSettings}
            onToast={setToast}
            onDuplicateName={(dupes, proceed) => setDuplicateNameState({ records: dupes, proceed })}
          />
          <RecentRecords records={recentRecords} onEdit={setEditingRecord} />
        </div>
      )}

      {activeTab === 'list' && (
        <RecordList
          records={records}
          onEdit={setEditingRecord}
          onDelete={setDeleteTarget}
          onRestore={(record) => {
            const result = restoreRecord(record.id);
            setToast(result.ok ? `${record.envelopeNo}번 기록을 복구했습니다.` : result.message);
          }}
          searchFocusToken={searchFocusToken}
        />
      )}

      {activeTab === 'reconcile' && (
        <ReconciliationPanel records={records} summary={summary} settings={settings} onSettingsChange={updateSettings} />
      )}

      {activeTab === 'summary' && (
        <SummaryPanel
          records={records}
          settings={settings}
          auditLogs={auditLogs}
          summary={summary}
          onCsvDownloaded={handleCsvDownloaded}
          onResetAll={resetAll}
        />
      )}

      {editingRecord && (
        <EditRecordModal
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={(patch) => {
            updateRecord(editingRecord.id, patch);
            setToast('기록을 수정했습니다.');
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="기록을 삭제할까요?"
          message="삭제된 항목은 합계에서 제외되며, 삭제 기록에서 복구할 수 있습니다."
          confirmText="삭제"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            deleteRecord(deleteTarget.id);
            setToast(`${deleteTarget.envelopeNo}번 기록을 삭제했습니다.`);
            setDeleteTarget(null);
          }}
        />
      )}

      {duplicateNameState && (
        <ConfirmDialog
          title="같은 이름의 기록이 있습니다."
          message="동명이인일 수 있습니다. 기존 기록을 확인한 뒤 계속 저장할 수 있습니다."
          confirmText="그래도 저장"
          onCancel={() => setDuplicateNameState(null)}
          onConfirm={() => {
            const proceed = duplicateNameState.proceed;
            setDuplicateNameState(null);
            proceed();
          }}
        >
          <div className="duplicateList">
            {duplicateNameState.records.map((record) => (
              <p key={record.id}>{record.envelopeNo}번 · {record.name} · {record.amount.toLocaleString('ko-KR')}원</p>
            ))}
          </div>
        </ConfirmDialog>
      )}

      <Toast
        message={toast}
        onClose={() => {
          setToast('');
          setStorageNotice('');
        }}
      />
    </Layout>
  );
}
