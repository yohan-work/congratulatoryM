import type { GiftRecord } from '../types/gift';

export function getActiveRecords(records: GiftRecord[]): GiftRecord[] {
  return records.filter((record) => !record.deletedAt);
}

export function getNextEnvelopeNo(records: GiftRecord[], fallback = 1): number {
  const active = getActiveRecords(records);
  if (active.length === 0) return Math.max(1, fallback);
  return Math.max(...active.map((record) => record.envelopeNo), fallback - 1) + 1;
}

export function findMissingEnvelopeNumbers(records: GiftRecord[]): number[] {
  const active = getActiveRecords(records);
  if (active.length === 0) return [];
  const used = new Set(active.map((record) => record.envelopeNo));
  const max = Math.max(...active.map((record) => record.envelopeNo));
  const missing: number[] = [];
  for (let no = 1; no <= max; no += 1) {
    if (!used.has(no)) missing.push(no);
  }
  return missing;
}

export function findDuplicateEnvelopeNumbers(records: GiftRecord[]): number[] {
  const active = getActiveRecords(records);
  const counts = new Map<number, number>();
  active.forEach((record) => counts.set(record.envelopeNo, (counts.get(record.envelopeNo) ?? 0) + 1));
  return [...counts.entries()].filter(([, count]) => count > 1).map(([no]) => no);
}

export function findDuplicateNames(records: GiftRecord[]): Array<{ name: string; records: GiftRecord[] }> {
  const groups = new Map<string, GiftRecord[]>();
  getActiveRecords(records).forEach((record) => {
    const key = record.name.trim();
    if (!key) return;
    groups.set(key, [...(groups.get(key) ?? []), record]);
  });
  return [...groups.entries()]
    .filter(([, grouped]) => grouped.length > 1)
    .map(([name, grouped]) => ({ name, records: grouped }));
}

export function isEnvelopeNoUsed(records: GiftRecord[], envelopeNo: number, exceptId?: string): boolean {
  return getActiveRecords(records).some((record) => record.envelopeNo === envelopeNo && record.id !== exceptId);
}
