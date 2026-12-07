import { Task, ViewMode, AppSettings, ColorSet, DragState } from './types';
import { parseDate, formatDate, addDays, diffDays } from './dateUtils';
import { isHoliday, getHolidaysForYear, isEvent, isWeekend } from './holidayUtils';

export { parseDate, formatDate, addDays, diffDays, isHoliday, getHolidaysForYear, isEvent, isWeekend };

// For backward compatibility
export const addWorkdays = (startDate: Date, workdays: number, settings: AppSettings): Date => {
  return calculateEndDate(startDate, workdays, settings).date;
};


export const CELL_WIDTH = 38; // Legacy default, replaced by VIEW_SETTINGS

export const VIEW_SETTINGS = {
  Day: { pixelsPerDay: 38, label: '日' },
  Week: { pixelsPerDay: 12, label: '週' }, // 1 week = 84px
  Month: { pixelsPerDay: 4, label: '月' }, // 1 month approx 120px
};

export const getPixelsPerDay = (viewMode: ViewMode, settings: AppSettings): number => {
  const cellWidths = settings.cellWidths || DEFAULT_SETTINGS.cellWidths!;

  if (viewMode === 'Day') {
    return cellWidths.Day;
  } else if (viewMode === 'Week') {
    return cellWidths.Week / 7;
  } else if (viewMode === 'Month') {
    return cellWidths.Month / 30;
  }
  return 38;
};

// Helper to generate lighter tints of a color
export const tintColor = (hex: string, factor: number): string => {
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return hex;

  let c = hex.substring(1);
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  r = Math.round(r + (255 - r) * factor);
  g = Math.round(g + (255 - g) * factor);
  b = Math.round(b + (255 - b) * factor);

  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

// Helper to generate darker shades of a color (for text generation)
export const shadeColor = (hex: string, factor: number): string => {
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return hex;

  let c = hex.substring(1);
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  r = Math.round(r * (1 - factor));
  g = Math.round(g * (1 - factor));
  b = Math.round(b * (1 - factor));

  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

// Default Palette converted to HEX for user customization
export const DEFAULT_PALETTE: ColorSet[] = [
  { bg: '#dbeafe', border: '#93c5fd', bar: '#3b82f6', textColor: '#ffffff' }, // Blue
  { bg: '#d1fae5', border: '#6ee7b7', bar: '#10b981', textColor: '#ffffff' }, // Emerald
  { bg: '#ffedd5', border: '#fdba74', bar: '#f97316', textColor: '#ffffff' }, // Orange
  { bg: '#ede9fe', border: '#c4b5fd', bar: '#8b5cf6', textColor: '#ffffff' }, // Violet
  { bg: '#cffafe', border: '#67e8f9', bar: '#0891b2', textColor: '#ffffff' }, // Cyan
  { bg: '#fef3c7', border: '#fcd34d', bar: '#d97706', textColor: '#ffffff' }, // Amber
  { bg: '#fae8ff', border: '#f0abfc', bar: '#d946ef', textColor: '#ffffff' }, // Fuchsia
  { bg: '#ecfccb', border: '#bef264', bar: '#65a30d', textColor: '#ffffff' }, // Lime
  { bg: '#e0e7ff', border: '#a5b4fc', bar: '#6366f1', textColor: '#ffffff' }, // Indigo
  { bg: '#ccfbf1', border: '#5eead4', bar: '#14b8a6', textColor: '#ffffff' }, // Teal
  { bg: '#e0f2fe', border: '#7dd3fc', bar: '#0284c7', textColor: '#ffffff' }, // Sky
  { bg: '#f3e8ff', border: '#d8b4fe', bar: '#9333ea', textColor: '#ffffff' }, // Purple
  { bg: '#fef9c3', border: '#fde047', bar: '#ca8a04', textColor: '#ffffff' }, // Yellow
  { bg: '#dcfce7', border: '#86efac', bar: '#16a34a', textColor: '#ffffff' }, // Green
  { bg: '#eff6ff', border: '#bfdbfe', bar: '#2563eb', textColor: '#ffffff' }, // Royal Blue (lighter bg)
  { bg: '#ecfdf5', border: '#a7f3d0', bar: '#059669', textColor: '#ffffff' }, // Deep Emerald (lighter bg)
  { bg: '#fff7ed', border: '#fed7aa', bar: '#ea580c', textColor: '#ffffff' }, // Burnt Orange (lighter bg)
  { bg: '#f0fdfa', border: '#99f6e4', bar: '#0d9488', textColor: '#ffffff' }, // Deep Teal (lighter bg)
  { bg: '#f5f3ff', border: '#ddd6fe', bar: '#7c3aed', textColor: '#ffffff' }, // Deep Violet (lighter bg)
  { bg: '#eef2ff', border: '#c7d2fe', bar: '#4f46e5', textColor: '#ffffff' }, // Deep Indigo (lighter bg)
];

export const DEFAULT_SETTINGS: AppSettings = {
  appName: 'GanttMalti',
  minDayUnit: 1,
  fontSize: 'small',
  taskLabelPosition: 'top',
  assigneePalette: DEFAULT_PALETTE,
  holidayColors: {
    headerBg: '#fef2f2', // bg-red-50
    gridBg: '#fef2f2',   // bg-red-50
    dateText: '#dc2626', // text-red-600 (Darker shade)
    weekdayText: '#f87171' // text-red-400 (Medium shade)
  },
  customHolidays: [],
  eventColors: {
    headerBg: '#fef9c3', // bg-yellow-100
    gridBg: '#fefce8',   // bg-yellow-50
    dateText: '#ca8a04', // text-yellow-600
    weekdayText: '#eab308' // text-yellow-500
  },
  customEvents: [],
  workdayConfig: {
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false, // Default: Exclude (Off)
    sunday: false,   // Default: Exclude (Off)
    holidays: false, // Default: Exclude (Off)
    custom: false    // Default: Exclude (Off) - Custom holidays are holidays
  },
  rowHeight: 32,
  cellWidths: {
    Day: 38,
    Week: 120,
    Month: 200
  },
  assigneeColorMap: {},
  autoSave: true,
  autoReload: true
};

// Replaced simple array export with logic that uses settings (handled in component)
// Keeping this for backward compatibility if needed, but components should use settings.
export const getPaletteColor = (index: number, palette: ColorSet[] = DEFAULT_PALETTE) => {
  return palette[index % palette.length];
};

// Basic date utilities are now in dateUtils.ts

export const getTimelineRange = (tasks: Task[], viewMode: ViewMode) => {
  let start: Date;
  let end: Date;

  if (tasks.length === 0) {
    const today = new Date();
    start = addDays(today, -5);
    end = addDays(today, 15);
  } else {
    let minDate = parseDate(tasks[0].startDate);
    let maxDate = parseDate(tasks[0].endDate);

    tasks.forEach((t) => {
      const s = parseDate(t.startDate);
      const e = parseDate(t.endDate);
      if (s < minDate) minDate = s;
      if (e > maxDate) maxDate = e;
    });

    start = addDays(minDate, -7);
    end = addDays(maxDate, 14);
  }

  if (viewMode === 'Week') {
    start.setDate(start.getDate() - start.getDay());
    end = addDays(end, 14);
  } else if (viewMode === 'Month') {
    start.setDate(1);
    end = addDays(end, 60);
  }

  return { start, end };
};

export const generateTicks = (start: Date, end: Date, viewMode: ViewMode): Date[] => {
  const arr = [];
  let current = new Date(start);
  current.setHours(0, 0, 0, 0);

  if (viewMode === 'Day') {
    while (current <= end) {
      arr.push(new Date(current));
      current = addDays(current, 1);
    }
  } else if (viewMode === 'Week') {
    while (current <= end) {
      arr.push(new Date(current));
      current = addDays(current, 7);
    }
  } else if (viewMode === 'Month') {
    current.setDate(1);
    while (current <= end) {
      arr.push(new Date(current));
      current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
    }
  }
  return arr;
};

export const generateId = () => Math.random().toString(36).substr(2, 9);

// タスクバーの位置と幅（px）。描画とドラッグ計算で同じ式を使うため一か所にまとめる。
// 開始 PM は半日右へずらし、開始 PM・終了 AM はそれぞれ半日短くする（最短は半日）。
export const getBarGeometry = (
  start: Date,
  end: Date,
  startTime: 'AM' | 'PM' | undefined,
  endTime: 'AM' | 'PM' | undefined,
  timelineStart: Date,
  pixelsPerDay: number
): { left: number; width: number } => {
  const offset = startTime === 'PM' ? 0.5 : 0;
  const rawDuration = diffDays(end, start) + 1;
  const duration = Math.max(0.5, rawDuration - offset - (endTime === 'AM' ? 0.5 : 0));
  return {
    left: (diffDays(start, timelineStart) + offset) * pixelsPerDay,
    width: duration * pixelsPerDay,
  };
};

// 表示順に並んだ ID 列から、from と to の間（両端を含む）を返す。どちらかが無ければ to だけ。
export const selectRangeIds = (orderedIds: string[], fromId: string, toId: string): string[] => {
  const a = orderedIds.indexOf(fromId);
  const b = orderedIds.indexOf(toId);
  if (a === -1 || b === -1) return [toId];
  return orderedIds.slice(Math.min(a, b), Math.max(a, b) + 1);
};

// Holiday calculation logic moved to holidayUtils.ts

// Deprecated functions removed

// Helper to check if a date is a workday based on settings
// Helper to check if a date is a workday based on settings
export const isWorkday = (date: Date, settings: AppSettings): boolean => {
  const dateStr = formatDate(date);
  const { workdayConfig, customHolidays } = settings;

  // 1. Custom Holidays (Considered as Holidays if workdayConfig.custom is false)
  if (customHolidays.includes(dateStr)) {
    return workdayConfig.custom;
  }

  // 2. National Holidays
  if (isHoliday(date, settings)) {
    return workdayConfig.holidays;
  }

  // 3. Weekends / Days of week
  const day = date.getDay();
  const dayMap: Record<number, keyof typeof workdayConfig> = {
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
    5: 'friday',
    6: 'saturday'
  };

  return !!workdayConfig[dayMap[day]];
};

// Helper to calculate workdays between two dates (inclusive)
// Updated to accept full settings
export const calculateWorkdays = (
  start: Date,
  end: Date,
  settings: AppSettings,
  startTime: 'AM' | 'PM' = 'AM',
  endTime: 'AM' | 'PM' = 'PM'
): number => {
  let count = 0;
  let current = new Date(start);
  const endDate = new Date(end);

  // Reset time part to ensure accurate day comparison
  current.setHours(0, 0, 0, 0);
  endDate.setHours(0, 0, 0, 0);

  // Swap if end < start (sanity check)
  if (current > endDate) return 0;

  while (current <= endDate) {
    if (isWorkday(current, settings)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  // Adjust for AM/PM
  // Adjust for AM/PM
  // Case 1: Start PM -> Missed morning (-0.5)
  // Only deduct if the start date itself is a workday (otherwise it wasn't counted anyway)
  if (startTime === 'PM' && isWorkday(start, settings)) count -= 0.5;

  // Case 2: End AM -> Missed afternoon (-0.5)
  // Only deduct if the end date itself is a workday
  if (endTime === 'AM' && isWorkday(end, settings)) count -= 0.5;

  // Safety: If start == end and Start PM and End AM, count might be negative calculationally?
  // 2/19(PM) to 2/19(AM) <- Invalid range if on same day.
  // Logic: 2/19 PM > 2/19 AM.
  // If user sets Start PM, End AM on same day, that is 0 or invalid (-0.5).
  // We should max(0, count).

  return Math.max(0, count);
};

// 稼働日を加算して終了日時（日付＋AM/PM）を計算する
export const calculateEndDate = (
  startDate: Date,
  workdays: number,
  settings: AppSettings,
  startTiming: 'AM' | 'PM' = 'AM'
): { date: Date, timing: 'AM' | 'PM' } => {

  let current = new Date(startDate);
  let remaining = workdays;

  // Initial deduction logic
  // If starting AM: We have 1.0 day potential today.
  // If starting PM: We have 0.5 day potential today.

  // Check if start date is workday
  if (isWorkday(current, settings)) {
    if (startTiming === 'AM') {
      if (remaining <= 0.5) return { date: current, timing: 'AM' }; // 0.5 day task (AM-AM)
      remaining -= 1.0;
      // If remaining becomes 0, it means it fit exactly in today (AM-PM).
      // But loop logic usually handles 'finding the day'.
      // Let's change strategy: consume capacity.
    } else {
      // PM Start
      if (remaining <= 0.5) return { date: current, timing: 'PM' }; // 0.5 day task (PM-PM)
      remaining -= 0.5;
    }
  }

  // If we still have remaining work, find next days
  while (remaining > 0) {
    current.setDate(current.getDate() + 1);
    if (isWorkday(current, settings)) {
      if (remaining <= 0.5) {
        // Fits in morning of this new day
        return { date: current, timing: 'AM' };
      }
      remaining -= 1.0;
    }
  }

  // If we exact-finished on a day (remaining <= 0 condition met exactly e.g. -0.5??)
  // Actually simplicity:
  // If remaining was 1.0. start AM. -1.0 = 0.
  // We want End PM of that day.
  // My logic above: if remaining <= 0.5 returns...
  // Start AM. days=1.0. 
  // IsWorkday. Remaining > 0.5. Remaining becomes 0. Loop logic continues?
  // No, loop condition `remaining > 0` is false.
  // We end up returning `current`?
  // We need to return valid end timing.

  // Fix:
  // Start AM. 1.0 days.
  // Deduced 1.0. Remaining 0.
  // Loop doesn't run.
  // Return { date: current, timing: 'PM' }.

  return { date: current, timing: 'PM' };
};

// Helper to add time units (respecting AM/PM boundaries)
export const addTimeUnits = (
  date: Date,
  timing: 'AM' | 'PM',
  deltaDays: number,
  minDayUnit: number
): { date: Date, timing: 'AM' | 'PM' } => {
  if (minDayUnit >= 1) {
    // Integer days only
    return { date: addDays(date, Math.round(deltaDays)), timing };
  }

  // Fractional support (0.5 units)
  const steps = Math.round(deltaDays / 0.5);
  let currentDate = new Date(date);
  let currentTiming = timing;

  if (steps > 0) {
    for (let i = 0; i < steps; i++) {
      if (currentTiming === 'AM') {
        currentTiming = 'PM';
      } else {
        currentDate = addDays(currentDate, 1);
        currentTiming = 'AM';
      }
    }
  } else if (steps < 0) {
    for (let i = 0; i < Math.abs(steps); i++) {
      if (currentTiming === 'PM') {
        currentTiming = 'AM';
      } else {
        currentDate = addDays(currentDate, -1);
        currentTiming = 'PM';
      }
    }
  }

  return { date: currentDate, timing: currentTiming };
};

// データの詳細なバリデーションとサニタイズ
export const validateGanttData = (data: any, currentSettings: AppSettings): { tasks: Task[], settings: AppSettings | null } => {
  if (typeof data !== 'object' || data === null) {
    throw new Error('データの形式が正しくありません。');
  }

  let extractedTasks: any[] = [];
  let extractedSettings: AppSettings | null = null;

  // 形式の判定 (配列: 旧形式 / オブジェクト: 新形式)
  if (Array.isArray(data)) {
    extractedTasks = data;
  } else {
    if (Array.isArray(data.tasks)) {
      extractedTasks = data.tasks;
      // 設定の抽出
      if (data.settings && typeof data.settings === 'object') {
        extractedSettings = { ...DEFAULT_SETTINGS, ...data.settings };
      } else if (typeof data.appName === 'string' && data.appName.trim() !== '') {
        extractedSettings = { ...currentSettings, appName: data.appName.trim() };
      }
    } else {
      throw new Error('データの形式が正しくありません。"tasks" プロパティが見つかりません。');
    }
  }


  const cleanTasks: Task[] = extractedTasks.map((t: any, index: number) => {
    const rowNum = index + 1;
    const tempName = t.name ? `「${t.name}」` : '（名称不明）';

    if (!t.id && t.id !== 0 && t.id !== '0') {
      throw new Error(`${rowNum}行目のタスクにIDがありません。`);
    }

    if (!t.name || typeof t.name !== 'string' || !t.name.trim()) {
      throw new Error(`${rowNum}行目 (ID: ${t.id}) のタスク名が無効、または空です。`);
    }

    const startDateStr = String(t.startDate || '');
    const endDateStr = String(t.endDate || '');
    const startDate = Date.parse(startDateStr);
    const endDate = Date.parse(endDateStr);

    if (!startDateStr || isNaN(startDate)) {
      throw new Error(`${rowNum}行目 ${tempName}: 開始日 (${t.startDate}) が無効な日付形式です。YYYY-MM-DD形式を確認してください。`);
    }
    if (!endDateStr || isNaN(endDate)) {
      throw new Error(`${rowNum}行目 ${tempName}: 終了日 (${t.endDate}) が無効な日付形式です。YYYY-MM-DD形式を確認してください。`);
    }

    if (startDate > endDate) {
      throw new Error(`${rowNum}行目 ${tempName}: 開始日が終了日より後になっています。\n開始日: ${t.startDate}, 終了日: ${t.endDate}`);
    }

    const progress = Number(t.progress);
    if (typeof t.progress === 'undefined' || isNaN(progress) || progress < 0 || progress > 100) {
      throw new Error(`${rowNum}行目 ${tempName}: 進捗率 (progress) は0〜100の数値である必要があります。`);
    }

    let workdays: number | undefined;
    if (typeof t.workdays !== 'undefined' && t.workdays !== null) {
      const w = Number(t.workdays);
      if (isNaN(w) || w < 0) {
        throw new Error(`${rowNum}行目 ${tempName}: 稼働日 (workdays) は0以上の数値である必要があります。`);
      }
      workdays = w;
    }

    const type: 'task' | 'milestone' = (t.type === 'milestone') ? 'milestone' : 'task';
    const startTime: 'AM' | 'PM' | undefined = (t.startTime === 'AM' || t.startTime === 'PM') ? t.startTime : undefined;
    const endTime: 'AM' | 'PM' | undefined = (t.endTime === 'AM' || t.endTime === 'PM') ? t.endTime : undefined;

    // --- データ整合性チェック (日の最小単位との不整合) ---
    const activeSettings = extractedSettings || currentSettings;
    if (activeSettings.minDayUnit >= 1) {
      const isFractionalTime = startTime === 'PM' || endTime === 'AM';
      const isFractionalWorkdays = workdays !== undefined && !Number.isInteger(workdays);

      if (isFractionalTime || isFractionalWorkdays) {
        let errorMsg = `${rowNum}行目 ${tempName}: 日の最小単位が 1 日（整数日）に設定されていますが、`;
        if (isFractionalTime) errorMsg += `半日単位の時刻設定（開始 PM または 終了 AM）が含まれています。`;
        if (isFractionalWorkdays) errorMsg += (isFractionalTime ? ' また、' : '') + `稼働日 (${workdays}) が整数ではありません。`;
        errorMsg += `\n\n【対処法】\n設定画面で「日の最小単位」を 0.5 日に変更するか、各タスクの開始・終了時刻を「全日（開始 AM / 終了 PM）」に修正してください。`;
        throw new Error(errorMsg);
      }
    }

    return {
      id: String(t.id),
      name: String(t.name).trim(),
      assignee: t.assignee ? String(t.assignee).trim() : '',
      startDate: startDateStr,
      endDate: endDateStr,
      progress: progress,
      workdays: workdays,
      type: type,
      startTime: startTime,
      endTime: endTime,
      note: t.note ? String(t.note).trim() : undefined
    };
  });

  return { tasks: cleanTasks, settings: extractedSettings };
};

// インポートデータのバリデーション
export const validateImportData = (content: string, currentSettings: AppSettings): { tasks: Task[], settings: AppSettings | null } => {
  if (!content || content.trim() === '') {
    throw new Error('ファイルが空です。');
  }

  let parsedData;
  try {
    parsedData = JSON.parse(content);
  } catch (jsonError) {
    throw new Error('ファイルが正しいJSON形式ではありません。\nカンマの不足や括弧の閉じ忘れがないか確認してください。');
  }

  return validateGanttData(parsedData, currentSettings);
};


// Legacy support removed

// --- 共有ファイルとの同期 ---

/** 共有ファイルへ書く内容（exportedAt を除く）。保存・未保存判定・リロード後の同期で同じ形を使う */
export const buildSaveData = (tasks: Task[], settings: AppSettings) => ({
  appName: settings.appName,
  settings,
  tasks: tasks.map(t => ({
    ...t,
    workdays: t.workdays ?? calculateWorkdays(parseDate(t.startDate), parseDate(t.endDate), settings, t.startTime, t.endTime)
  }))
});

/** 最後の編集からこの時間はオートリロードを保留する（ミリ秒） */
export const AUTO_RELOAD_HOLD_MS = 3000;

export type AutoReloadAction = 'reload' | 'wait' | 'backupAndReload';

/**
 * 外部更新を検知したときの動作を決める。
 * 未保存の編集が無ければすぐ読み込む。あれば最後の編集から holdMs 待ち（その間のオートセーブに任せる）、
 * それでも残っていれば、編集を退避してから外部の内容を読み込む。
 */
export const decideAutoReload = (
  hasUnsavedChanges: boolean,
  now: number,
  lastEditAt: number,
  holdMs: number = AUTO_RELOAD_HOLD_MS
): AutoReloadAction => {
  if (!hasUnsavedChanges) return 'reload';
  if (now - lastEditAt < holdMs) return 'wait';
  return 'backupAndReload';
};

/** 競合で退避するスナップショットの名前 */
export const conflictBackupName = (date: Date): string => {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `競合退避 ${formatDate(date)} ${hh}:${mm}`;
};

// ドラッグ中に表示する稼働日。ドロップ時に保存される値と同じ決め方にする（useGanttDrag の handleMouseUp）。
// 移動は稼働日を保ったまま終了日を計算するので開始時の値、リサイズは現在の期間から計算し直す。
export const getDragWorkdays = (
  mode: DragState['mode'],
  snapshotWorkdays: number | undefined,
  start: Date,
  end: Date,
  startTime: 'AM' | 'PM' | undefined,
  endTime: 'AM' | 'PM' | undefined,
  settings: AppSettings
): number => {
  if (mode === 'move' && snapshotWorkdays !== undefined) return snapshotWorkdays;
  return calculateWorkdays(start, end, settings, startTime || 'AM', endTime || 'PM');
};

// ドラッグ中のバー付近に出す文字列。進捗は「N%」、マイルストーンは日付だけ。
export const formatDragLabel = (p: {
  mode: DragState['mode'];
  isMilestone: boolean;
  start: Date;
  end: Date;
  startTime?: 'AM' | 'PM';
  endTime?: 'AM' | 'PM';
  workdays?: number;
  progress?: number;
}): string => {
  const md = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
  if (p.mode === 'change-progress') return `${p.progress ?? 0}%`;
  if (p.isMilestone) return md(p.start);
  const range = `${md(p.start)} ${p.startTime || 'AM'} 〜 ${md(p.end)} ${p.endTime || 'PM'}`;
  return p.workdays === undefined ? range : `${range}・稼働日 ${p.workdays}`;
};
