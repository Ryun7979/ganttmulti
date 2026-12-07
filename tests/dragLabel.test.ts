import { describe, it, expect } from 'vitest';
import { parseDate, calculateWorkdays, formatDragLabel, getDragWorkdays, DEFAULT_SETTINGS } from '../utils';

// ドラッグ中の表示は、ドロップ後に保存される値と一致しなければならない（T9）
const settings = DEFAULT_SETTINGS; // 土日・祝日は休み

describe('getDragWorkdays', () => {
  const mon = parseDate('2026-12-07');
  const wed = parseDate('2026-12-09');
  const mon2 = parseDate('2026-12-14');

  it('移動は開始時の稼働日をそのまま返す（保存時も変わらない）', () => {
    expect(getDragWorkdays('move', 3, mon2, mon2, 'AM', 'PM', settings)).toBe(3);
  });

  it('リサイズは現在の期間から計算し直す（保存時と同じ calculateWorkdays）', () => {
    expect(getDragWorkdays('resize-right', 3, mon, mon2, 'AM', 'PM', settings))
      .toBe(calculateWorkdays(mon, mon2, settings, 'AM', 'PM'));
    expect(getDragWorkdays('resize-left', 3, mon, wed, 'PM', 'PM', settings)).toBe(2.5);
  });

  it('時刻が未設定なら AM〜PM とみなす', () => {
    expect(getDragWorkdays('resize-right', undefined, mon, wed, undefined, undefined, settings)).toBe(3);
  });
});

describe('formatDragLabel', () => {
  const start = parseDate('2026-12-08');
  const end = parseDate('2026-12-10');

  it('移動・リサイズは期間と稼働日', () => {
    expect(formatDragLabel({ mode: 'move', isMilestone: false, start, end, startTime: 'AM', endTime: 'PM', workdays: 3 }))
      .toBe('12/8 AM 〜 12/10 PM・稼働日 3');
    expect(formatDragLabel({ mode: 'resize-left', isMilestone: false, start, end, startTime: 'PM', endTime: 'AM', workdays: 1.5 }))
      .toBe('12/8 PM 〜 12/10 AM・稼働日 1.5');
  });

  it('時刻が未設定なら AM / PM を表示する', () => {
    expect(formatDragLabel({ mode: 'resize-right', isMilestone: false, start, end, workdays: 3 }))
      .toBe('12/8 AM 〜 12/10 PM・稼働日 3');
  });

  it('進捗は割合だけ', () => {
    expect(formatDragLabel({ mode: 'change-progress', isMilestone: false, start, end, progress: 60 })).toBe('60%');
  });

  it('マイルストーンは日付だけ', () => {
    expect(formatDragLabel({ mode: 'move', isMilestone: true, start, end, workdays: 1 })).toBe('12/8');
  });
});
