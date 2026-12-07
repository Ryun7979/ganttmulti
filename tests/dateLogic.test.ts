import { describe, it, expect } from 'vitest';
import { parseDate, formatDate, calculateWorkdays, calculateEndDate, getHolidaysForYear, DEFAULT_SETTINGS } from '../utils';

// 稼働日・祝日計算は保存データ（workdays, endDate）に直結するため、純粋関数として回帰を押さえる
const settings = DEFAULT_SETTINGS; // 土日・祝日は休み

describe('parseDate', () => {
  it('YYYY-MM-DD をローカル日付の 0 時として解釈する', () => {
    const d = parseDate('2026-01-05');
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 0, 5, 0]);
  });

  it('formatDate と往復して同じ文字列に戻る', () => {
    expect(formatDate(parseDate('2026-12-31'))).toBe('2026-12-31');
  });
});

describe('getHolidaysForYear (2026)', () => {
  const h = getHolidaysForYear(2026);
  it.each([
    ['2026-01-12', '成人の日（ハッピーマンデー）'],
    ['2026-03-20', '春分の日'],
    ['2026-05-06', '振替休日（5/3 日曜）'],
    ['2026-09-22', '国民の休日（敬老の日と秋分の日の間）'],
    ['2026-09-23', '秋分の日'],
  ])('%s は祝日（%s）', (date) => {
    expect(h.has(date)).toBe(true);
  });
});

describe('calculateWorkdays', () => {
  it('月〜金は 5 日', () => {
    expect(calculateWorkdays(parseDate('2026-12-07'), parseDate('2026-12-11'), settings)).toBe(5);
  });
  it('土日を挟むと除外される', () => {
    expect(calculateWorkdays(parseDate('2026-12-07'), parseDate('2026-12-14'), settings)).toBe(6);
  });
  it('開始 PM は半日減る', () => {
    expect(calculateWorkdays(parseDate('2026-12-07'), parseDate('2026-12-11'), settings, 'PM', 'PM')).toBe(4.5);
  });
  it('終了日が開始日より前なら 0', () => {
    expect(calculateWorkdays(parseDate('2026-12-11'), parseDate('2026-12-07'), settings)).toBe(0);
  });
});

describe('calculateEndDate', () => {
  const end = (start: string, days: number, timing: 'AM' | 'PM' = 'AM') => {
    const r = calculateEndDate(parseDate(start), days, settings, timing);
    return `${formatDate(r.date)} ${r.timing}`;
  };
  it('1 日なら同日 PM', () => expect(end('2026-12-07', 1)).toBe('2026-12-07 PM'));
  it('0.5 日なら同日 AM', () => expect(end('2026-12-07', 0.5)).toBe('2026-12-07 AM'));
  it('5 日なら同じ週の金曜 PM', () => expect(end('2026-12-07', 5)).toBe('2026-12-11 PM'));
  it('金曜開始 2 日なら週末を飛ばして月曜 PM', () => expect(end('2026-12-11', 2)).toBe('2026-12-14 PM'));
});
