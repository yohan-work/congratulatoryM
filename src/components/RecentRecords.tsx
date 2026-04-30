import type { GiftRecord } from '../types/gift';
import { formatCurrency, padEnvelopeNo } from '../utils/formatCurrency';

type RecentRecordsProps = {
  records: GiftRecord[];
  onEdit: (record: GiftRecord) => void;
};

export function RecentRecords({ records, onEdit }: RecentRecordsProps) {
  return (
    <section className="sectionBlock">
      <div className="sectionTitle">
        <h2>최근 입력</h2>
        <span>최근 5개</span>
      </div>
      {records.length === 0 ? (
        <p className="emptyText">아직 입력된 기록이 없습니다.</p>
      ) : (
        <div className="stack">
          {records.map((record) => (
            <article className="compactCard" key={record.id}>
              <div>
                <strong>{padEnvelopeNo(record.envelopeNo)} · {record.name || '이름 미확인'}</strong>
                <p>{record.side} · {record.paymentMethod}</p>
              </div>
              <div className="rightGroup">
                <strong>{formatCurrency(record.amount)}</strong>
                <button className="textButton" type="button" onClick={() => onEdit(record)}>
                  수정
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
