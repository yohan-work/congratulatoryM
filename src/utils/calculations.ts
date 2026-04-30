import type { AppSummary, GiftRecord, Relation, Side, SummaryBucket } from '../types/gift';
import { RELATIONS, SIDES } from '../types/gift';
import { getActiveRecords } from './envelope';

const amountRanges = ['30,000 이하', '50,000', '100,000', '200,000 이상', '500,000 이상', '1,000,000 이상'];

function emptyBucket(): SummaryBucket {
  return { count: 0, total: 0, average: 0 };
}

function finalize(bucket: SummaryBucket): SummaryBucket {
  return { ...bucket, average: bucket.count > 0 ? Math.round(bucket.total / bucket.count) : 0 };
}

function getAmountRange(amount: number): string {
  if (amount >= 1000000) return '1,000,000 이상';
  if (amount >= 500000) return '500,000 이상';
  if (amount >= 200000) return '200,000 이상';
  if (amount === 100000) return '100,000';
  if (amount === 50000) return '50,000';
  return '30,000 이하';
}

export function calculateSummary(records: GiftRecord[]): AppSummary {
  const activeRecords = getActiveRecords(records);
  const bySide = Object.fromEntries(SIDES.map((side) => [side, emptyBucket()])) as Record<Side, SummaryBucket>;
  const byRelation = Object.fromEntries(RELATIONS.map((relation) => [relation, emptyBucket()])) as Record<Relation, SummaryBucket>;
  const byAmountRange = Object.fromEntries(amountRanges.map((range) => [range, emptyBucket()])) as Record<string, SummaryBucket>;

  let totalAmount = 0;
  let cashAmount = 0;
  let transferAmount = 0;
  let pendingCount = 0;

  activeRecords.forEach((record) => {
    totalAmount += record.amount;
    if (record.paymentMethod === '현금') cashAmount += record.amount;
    if (record.paymentMethod === '계좌이체') transferAmount += record.amount;
    if (record.status === '보류') pendingCount += 1;

    bySide[record.side].count += 1;
    bySide[record.side].total += record.amount;
    byRelation[record.relation].count += 1;
    byRelation[record.relation].total += record.amount;
    const range = getAmountRange(record.amount);
    byAmountRange[range].count += 1;
    byAmountRange[range].total += record.amount;
  });

  SIDES.forEach((side) => {
    bySide[side] = finalize(bySide[side]);
  });
  RELATIONS.forEach((relation) => {
    byRelation[relation] = finalize(byRelation[relation]);
  });
  amountRanges.forEach((range) => {
    byAmountRange[range] = finalize(byAmountRange[range]);
  });

  return {
    activeRecords,
    totalCount: activeRecords.length,
    totalAmount,
    cashAmount,
    transferAmount,
    averageAmount: activeRecords.length > 0 ? Math.round(totalAmount / activeRecords.length) : 0,
    pendingCount,
    bySide,
    byRelation,
    byAmountRange,
  };
}

export function calculateCashCountTotal(counts: Record<string, number>): number {
  return (
    (counts.count50000 || 0) * 50000 +
    (counts.count10000 || 0) * 10000 +
    (counts.count5000 || 0) * 5000 +
    (counts.count1000 || 0) * 1000 +
    (counts.count500 || 0) * 500 +
    (counts.count100 || 0) * 100
  );
}
