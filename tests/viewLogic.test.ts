import { describe, it, expect } from 'vitest';
import { parseDate, getBarGeometry, selectRangeIds } from '../utils';

// バーの位置・幅は描画と進捗ドラッグで共有する。半日（AM/PM）の扱いがずれると進捗率がずれる（T3）
describe('getBarGeometry', () => {
  const t0 = parseDate('2026-12-01');
  const ppd = 40;

  it('AM 開始・PM 終了は丸 1 日単位', () => {
    expect(getBarGeometry(parseDate('2026-12-03'), parseDate('2026-12-04'), 'AM', 'PM', t0, ppd))
      .toEqual({ left: 80, width: 80 });
  });
  it('時刻未設定は AM 開始・PM 終了とみなす', () => {
    expect(getBarGeometry(parseDate('2026-12-03'), parseDate('2026-12-04'), undefined, undefined, t0, ppd))
      .toEqual({ left: 80, width: 80 });
  });
  it('PM 開始は半日右へずれて半日短い', () => {
    expect(getBarGeometry(parseDate('2026-12-03'), parseDate('2026-12-04'), 'PM', 'PM', t0, ppd))
      .toEqual({ left: 100, width: 60 });
  });
  it('AM 終了は半日短い', () => {
    expect(getBarGeometry(parseDate('2026-12-03'), parseDate('2026-12-04'), 'AM', 'AM', t0, ppd))
      .toEqual({ left: 80, width: 60 });
  });
  it('同日の PM 開始・AM 終了でも最短は半日', () => {
    expect(getBarGeometry(parseDate('2026-12-03'), parseDate('2026-12-03'), 'PM', 'AM', t0, ppd))
      .toEqual({ left: 100, width: 20 });
  });
});

// 範囲選択は表示順で取る（T2）
describe('selectRangeIds', () => {
  const order = ['c', 'a', 'd', 'b'];
  it('表示順で間の ID を両端込みで返す', () => {
    expect(selectRangeIds(order, 'c', 'd')).toEqual(['c', 'a', 'd']);
  });
  it('逆向きでも同じ範囲', () => {
    expect(selectRangeIds(order, 'b', 'a')).toEqual(['a', 'd', 'b']);
  });
  it('起点が表示されていなければクリックした ID だけ', () => {
    expect(selectRangeIds(order, 'x', 'a')).toEqual(['a']);
  });
});
