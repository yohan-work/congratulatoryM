import type { GiftRecord } from '../types/gift';
import { formatCurrency, formatDateTime, padEnvelopeNo } from '../utils/formatCurrency';

type RecordCardProps = {
  record: GiftRecord;
  onEdit: (record: GiftRecord) => void;
  onDelete: (record: GiftRecord) => void;
  onRestore?: (record: GiftRecord) => void;
};

export function RecordCard({ record, onEdit, onDelete, onRestore }: RecordCardProps) {
  return (
    <article className={record.deletedAt ? 'recordCard deleted' : 'recordCard'}>
      <div className="recordTop">
        <div>
          <span className="recordNo">{padEnvelopeNo(record.envelopeNo)}</span>
          <h3>{record.name || '이름 미확인'}</h3>
        </div>
        <strong>{formatCurrency(record.amount)}</strong>
      </div>
      <div className="metaGrid">
        <span>{record.side}</span>
        <span>{record.relation}</span>
        <span>{record.paymentMethod}</span>
        <span className={record.status === '보류' ? 'status pending' : 'status'}>{record.status}</span>
      </div>
      {record.memo && <p className="memo">{record.memo}</p>}
      <p className="timeText">입력 {formatDateTime(record.createdAt)} · 수정 {formatDateTime(record.updatedAt)}</p>
      <div className="cardActions">
        {record.deletedAt ? (
          <button className="button secondary" type="button" onClick={() => onRestore?.(record)}>
            복구
          </button>
        ) : (
          <>
            <button className="button secondary" type="button" onClick={() => onEdit(record)}>
              수정
            </button>
            <button className="button ghost" type="button" onClick={() => onDelete(record)}>
              삭제
            </button>
          </>
        )}
      </div>
    </article>
  );
}
