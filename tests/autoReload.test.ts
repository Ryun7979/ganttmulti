import { describe, it, expect } from 'vitest';
import { buildSaveData, decideAutoReload, conflictBackupName, AUTO_RELOAD_HOLD_MS, DEFAULT_SETTINGS } from '../utils';
import { Task } from '../types';

// T1: オートリロードで未保存の編集を失わないための判定
describe('decideAutoReload', () => {
  it('未保存の編集が無ければすぐ読み込む', () => {
    expect(decideAutoReload(false, 10_000, 9_900)).toBe('reload');
  });

  it('未保存の編集があり、最後の編集から保留時間内なら待つ', () => {
    expect(decideAutoReload(true, 10_000, 10_000 - AUTO_RELOAD_HOLD_MS + 1)).toBe('wait');
  });

  it('保留時間が過ぎても未保存なら、退避してから読み込む', () => {
    expect(decideAutoReload(true, 10_000, 10_000 - AUTO_RELOAD_HOLD_MS)).toBe('backupAndReload');
  });
});

describe('buildSaveData', () => {
  const task: Task = { id: 'a', name: 'x', assignee: '', startDate: '2026-12-07', endDate: '2026-12-11', progress: 0 } as Task;

  it('workdays が無いタスクは計算して埋め、時刻未設定は AM〜PM とみなす', () => {
    const data = buildSaveData([task], DEFAULT_SETTINGS);
    const explicit = buildSaveData([{ ...task, startTime: 'AM', endTime: 'PM' }], DEFAULT_SETTINGS);
    expect(data.tasks[0].workdays).toBe(5); // 2026-12-07(月)〜11(金)
    expect(data.tasks[0].workdays).toBe(explicit.tasks[0].workdays);
  });

  it('同じ入力なら同じ JSON になり、未保存判定が誤検知しない', () => {
    expect(JSON.stringify(buildSaveData([task], DEFAULT_SETTINGS)))
      .toBe(JSON.stringify(buildSaveData([{ ...task }], { ...DEFAULT_SETTINGS })));
  });

  it('既にある workdays は書き換えない', () => {
    expect(buildSaveData([{ ...task, workdays: 2 }], DEFAULT_SETTINGS).tasks[0].workdays).toBe(2);
  });
});

describe('conflictBackupName', () => {
  it('ローカル時刻で「競合退避 YYYY-MM-DD HH:mm」を作る', () => {
    expect(conflictBackupName(new Date(2026, 11, 7, 9, 5))).toBe('競合退避 2026-12-07 09:05');
  });
});
