export type Side = '신부 측' | '신랑 측' | '부모님 측' | '기타';
export type Relation = '친구' | '회사' | '교회' | '친척' | '지인' | '기타';
export type PaymentMethod = '현금' | '계좌이체';
export type RecordStatus = '정상' | '보류';

export type GiftRecord = {
  id: string;
  envelopeNo: number;
  name: string;
  side: Side;
  relation: Relation;
  amount: number;
  paymentMethod: PaymentMethod;
  status: RecordStatus;
  memo: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type AuditLog = {
  id: string;
  recordId: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE';
  before?: unknown;
  after?: unknown;
  createdAt: string;
};

export type Settings = {
  currentEnvelopeNo: number;
  keepPreviousSelections: boolean;
  lastSide: Side;
  lastRelation: Relation;
  lastPaymentMethod: PaymentMethod;
  lastSavedAt?: string;
  manualCashAmount: number;
  cashCheckSource: 'manual' | 'cash-counter';
  csvDownloadBaselineCount: number;
  cashCounts: CashCounts;
  checklist: ClosingChecklist;
};

export type CashCounts = {
  count50000: number;
  count10000: number;
  count5000: number;
  count1000: number;
  count500: number;
  count100: number;
};

export type ClosingChecklist = {
  envelopeCountChecked: boolean;
  actualCashChecked: boolean;
  cashMatchesChecked: boolean;
  transferChecked: boolean;
  missingChecked: boolean;
  duplicateChecked: boolean;
  pendingChecked: boolean;
  csvDownloaded: boolean;
  summaryChecked: boolean;
};

export type SummaryBucket = {
  count: number;
  total: number;
  average: number;
};

export type AppSummary = {
  activeRecords: GiftRecord[];
  totalCount: number;
  totalAmount: number;
  cashAmount: number;
  transferAmount: number;
  averageAmount: number;
  pendingCount: number;
  bySide: Record<Side, SummaryBucket>;
  byRelation: Record<Relation, SummaryBucket>;
  byAmountRange: Record<string, SummaryBucket>;
};

export const SIDES: Side[] = ['신부 측', '신랑 측', '부모님 측', '기타'];
export const RELATIONS: Relation[] = ['친구', '회사', '교회', '친척', '지인', '기타'];
export const PAYMENT_METHODS: PaymentMethod[] = ['현금', '계좌이체'];
export const STATUSES: RecordStatus[] = ['정상', '보류'];
