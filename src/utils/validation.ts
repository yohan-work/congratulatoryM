import type { GiftRecord, PaymentMethod, RecordStatus } from '../types/gift';
import { isEnvelopeNoUsed } from './envelope';

export type DraftRecord = Pick<GiftRecord, 'envelopeNo' | 'name' | 'side' | 'relation' | 'amount' | 'memo'> & {
  paymentMethod: PaymentMethod | '';
  status: RecordStatus;
};

export function validateBeforeSave(records: GiftRecord[], draft: DraftRecord): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(draft.envelopeNo) || draft.envelopeNo <= 0) {
    errors.push('봉투번호를 1 이상으로 입력해주세요.');
  }
  if (isEnvelopeNoUsed(records, draft.envelopeNo)) {
    errors.push('이미 사용된 봉투번호입니다. 목록에서 기존 기록을 확인해주세요.');
  }
  if (draft.status === '정상' && !draft.name.trim()) {
    errors.push('이름을 입력해주세요. 이름을 모르면 보류 저장을 사용해주세요.');
  }
  if (!Number.isFinite(draft.amount) || draft.amount <= 0) {
    errors.push('금액을 선택하거나 입력해주세요.');
  }
  if (!draft.paymentMethod) {
    errors.push('전달방식을 선택해주세요.');
  }
  if (draft.status === '보류' && !draft.memo.trim()) {
    errors.push('보류 사유를 메모에 적어주세요.');
  }
  return errors;
}

export function needsUnusualAmountConfirm(amount: number): boolean {
  return amount > 0 && (amount < 10000 || amount > 1000000);
}
