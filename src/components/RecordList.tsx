import { useEffect, useMemo, useRef, useState } from 'react';
import type { GiftRecord, PaymentMethod, RecordStatus, Relation, Side } from '../types/gift';
import { PAYMENT_METHODS, RELATIONS, SIDES } from '../types/gift';
import { getActiveRecords } from '../utils/envelope';
import { RecordCard } from './RecordCard';

type SortKey = 'latest' | 'envelope' | 'amount';

type RecordListProps = {
  records: GiftRecord[];
  onEdit: (record: GiftRecord) => void;
  onDelete: (record: GiftRecord) => void;
  onRestore: (record: GiftRecord) => void;
  searchFocusToken: number;
};

export function RecordList({ records, onEdit, onDelete, onRestore, searchFocusToken }: RecordListProps) {
  const [query, setQuery] = useSyncedState('');
  const [side, setSide] = useSyncedState<Side | '전체'>('전체');
  const [relation, setRelation] = useSyncedState<Relation | '전체'>('전체');
  const [payment, setPayment] = useSyncedState<PaymentMethod | '전체'>('전체');
  const [status, setStatus] = useSyncedState<RecordStatus | '전체'>('전체');
  const [sort, setSort] = useSyncedState<SortKey>('latest');
  const [showDeleted, setShowDeleted] = useSyncedState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchFocusToken > 0) inputRef.current?.focus();
  }, [searchFocusToken]);

  const filtered = useMemo(() => {
    const source = showDeleted ? records.filter((record) => record.deletedAt) : getActiveRecords(records);
    return source
      .filter((record) => {
        const q = query.trim();
        const matchesQuery = !q || record.name.includes(q) || String(record.envelopeNo).includes(q);
        return (
          matchesQuery &&
          (side === '전체' || record.side === side) &&
          (relation === '전체' || record.relation === relation) &&
          (payment === '전체' || record.paymentMethod === payment) &&
          (status === '전체' || record.status === status)
        );
      })
      .sort((a, b) => {
        if (sort === 'envelope') return a.envelopeNo - b.envelopeNo;
        if (sort === 'amount') return b.amount - a.amount;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [payment, query, records, relation, showDeleted, side, sort, status]);

  return (
    <section className="pageStack">
      <div className="toolbar">
        <label className="searchField">
          <span>검색</span>
          <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="이름 또는 봉투번호" />
        </label>
        <button className={showDeleted ? 'button primary' : 'button secondary'} type="button" onClick={() => setShowDeleted(!showDeleted)}>
          {showDeleted ? '삭제 기록 보는 중' : '삭제 기록'}
        </button>
      </div>
      <div className="filterGrid">
        <select value={side} onChange={(event) => setSide(event.target.value as Side | '전체')}>
          {['전체', ...SIDES].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={relation} onChange={(event) => setRelation(event.target.value as Relation | '전체')}>
          {['전체', ...RELATIONS].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={payment} onChange={(event) => setPayment(event.target.value as PaymentMethod | '전체')}>
          {['전체', ...PAYMENT_METHODS].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={status} onChange={(event) => setStatus(event.target.value as RecordStatus | '전체')}>
          {['전체', '정상', '보류'].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
          <option value="latest">최신순</option>
          <option value="envelope">봉투번호순</option>
          <option value="amount">금액 높은순</option>
        </select>
      </div>
      <p className="resultCount">{filtered.length}건</p>
      {filtered.length === 0 ? (
        <p className="emptyText">조건에 맞는 기록이 없습니다.</p>
      ) : (
        <div className="recordGrid">
          {filtered.map((record) => (
            <RecordCard key={record.id} record={record} onEdit={onEdit} onDelete={onDelete} onRestore={onRestore} />
          ))}
        </div>
      )}
    </section>
  );
}

function useSyncedState<T>(initial: T): [T, (value: T) => void] {
  return useState<T>(initial);
}
