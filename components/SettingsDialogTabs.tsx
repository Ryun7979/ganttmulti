import React from 'react';
import { AppSettings, ColorSet } from '../types';
import { Button } from './Button';
import { DEFAULT_SETTINGS } from '../utils';
import { RefreshCw, Trash2, Plus, AlertCircle, RotateCcw, BookOpen, CheckCircle2, Download, Upload, UserCircle } from 'lucide-react';

// --- Sub-components for Tabs ---

export const GeneralSettingsTab: React.FC<{
    settings: AppSettings;
    isSupported: boolean;
    onChange: (settings: AppSettings) => void;
}> = ({ settings, isSupported, onChange }) => (
    <div className="space-y-4">
        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">プロジェクト名</label>
            <input
                type="text"
                value={settings.appName || ''}
                onChange={(e) => onChange({ ...settings, appName: e.target.value })}
                placeholder="例: GanttMalti"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
            <p className="text-xs text-gray-500">画面左上に表示されるタイトルです。</p>
        </div>

        <div className="space-y-2 pt-4 border-t">
            <label className="text-sm font-medium text-gray-700">日の最小単位</label>
            <select
                value={settings.minDayUnit || 1}
                onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    const currentDayWidth = settings.cellWidths?.Day || DEFAULT_SETTINGS.cellWidths!.Day;
                    let newSettings = { ...settings, minDayUnit: val };

                    if (currentDayWidth < 90) {
                        newSettings = {
                            ...newSettings,
                            cellWidths: {
                                ...(settings.cellWidths || DEFAULT_SETTINGS.cellWidths!),
                                Day: 90
                            }
                        };
                    }
                    onChange(newSettings);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            >
                <option value={1}>1日</option>
                <option value={0.5}>0.5日</option>
            </select>
            <p className="text-xs text-gray-500">
                工数管理の最小単位を設定します。<br />
                <span className="text-amber-600">※ 1日より小さい設定にする場合は「セルの幅（日）」を広く設定してください。</span>
            </p>
        </div>

        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">フォントサイズ</label>
            <select
                value={settings.fontSize || 'small'}
                onChange={(e) => onChange({ ...settings, fontSize: e.target.value as 'small' | 'medium' | 'large' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            >
                <option value="small">小 (標準)</option>
                <option value="medium">中</option>
                <option value="large">大</option>
            </select>
            <p className="text-xs text-gray-500">画面全体の文字サイズを調整します。</p>
        </div>

        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">タスク名の表示位置</label>
            <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="radio"
                        name="taskLabelPosition"
                        value="right"
                        checked={settings.taskLabelPosition === 'right'}
                        onChange={() => onChange({ ...settings, taskLabelPosition: 'right' })}
                        className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">右</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="radio"
                        name="taskLabelPosition"
                        value="top"
                        checked={settings.taskLabelPosition === 'top' || !settings.taskLabelPosition}
                        onChange={() => onChange({ ...settings, taskLabelPosition: 'top' })}
                        className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">上 (標準)</span>
                </label>
            </div>
            <p className="text-xs text-gray-500">ガントチャート上のタスク名の表示位置を設定します。</p>
        </div>


        <div className="space-y-4 pt-4 border-t">
            {!isSupported && (
                <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg text-xs leading-relaxed">
                    <p className="font-bold text-orange-800 mb-1 flex items-center gap-1">
                        <AlertCircle size={14} /> お使いのブラウザについて
                    </p>
                    <p className="text-orange-900">
                        現在のブラウザ（Firefoxなど）は直接のファイル上書き保存に対応していません。<br />
                        <strong>「オートセーブ」「オートリロード」機能は無効化されています。</strong>
                        これらを有効にするには、Google Chrome や Microsoft Edge をご利用ください。
                    </p>
                </div>
            )}

            <div className={`flex items-center justify-between ${!isSupported ? 'opacity-50' : ''}`}>
                <div>
                    <label className="text-sm font-medium text-gray-700">オートセーブ</label>
                    <p className="text-xs text-gray-500">変更時に自動的にインポート元のファイルを上書き保存します。</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={isSupported ? (settings.autoSave ?? true) : false}
                        disabled={!isSupported}
                        onChange={(e) => onChange({ ...settings, autoSave: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
            </div>

            <div className={`flex items-center justify-between ${!isSupported ? 'opacity-50' : ''}`}>
                <div>
                    <label className="text-sm font-medium text-gray-700">オートリロード</label>
                    <p className="text-xs text-gray-500">インポート元のファイルが外部で更新された際に、自動的に読み込みます。</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={isSupported ? (settings.autoReload ?? true) : false}
                        disabled={!isSupported}
                        onChange={(e) => onChange({ ...settings, autoReload: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
            </div>
        </div>

        <div className="space-y-4 pt-4 border-t">
            <h4 className="text-sm font-bold text-gray-700">表示設定</h4>
            <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-700">セルの高さ</label>
                        <span className="text-xs font-mono text-gray-500">{settings.rowHeight || 32}px</span>
                    </div>
                    <input
                        type="range"
                        min={30}
                        max={70}
                        value={settings.rowHeight || 32}
                        onChange={(e) => {
                            const val = parseInt(e.target.value) || 32;
                            onChange({ ...settings, rowHeight: val });
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-700">セルの幅 (日)</label>
                        <span className="text-xs font-mono text-gray-500">{settings.cellWidths?.Day || 38}px</span>
                    </div>
                    <input
                        type="range"
                        min={20}
                        max={150}
                        value={settings.cellWidths?.Day || 38}
                        onChange={(e) => {
                            const val = parseInt(e.target.value) || 38;
                            const current = settings.cellWidths || DEFAULT_SETTINGS.cellWidths;
                            onChange({
                                ...settings,
                                cellWidths: { ...current!, Day: val }
                            });
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-700">セルの幅 (週)</label>
                        <span className="text-xs font-mono text-gray-500">{settings.cellWidths?.Week || 120}px</span>
                    </div>
                    <input
                        type="range"
                        min={60}
                        max={200}
                        value={settings.cellWidths?.Week || 120}
                        onChange={(e) => {
                            const val = parseInt(e.target.value) || 120;
                            const current = settings.cellWidths || DEFAULT_SETTINGS.cellWidths;
                            onChange({
                                ...settings,
                                cellWidths: { ...current!, Week: val }
                            });
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-700">セルの幅 (月)</label>
                        <span className="text-xs font-mono text-gray-500">{settings.cellWidths?.Month || 200}px</span>
                    </div>
                    <input
                        type="range"
                        min={90}
                        max={350}
                        value={settings.cellWidths?.Month || 200}
                        onChange={(e) => {
                            const val = parseInt(e.target.value) || 200;
                            const current = settings.cellWidths || DEFAULT_SETTINGS.cellWidths;
                            onChange({
                                ...settings,
                                cellWidths: { ...current!, Month: val }
                            });
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
            </div>
            <p className="text-xs text-gray-500">
                スライダーで各表示モードのセル幅と行の高さを調整できます。
            </p>
        </div>

        <div className="space-y-3 pt-4 border-t">
            <h4 className="text-sm font-bold text-gray-700">稼働日設定</h4>
            <p className="text-xs text-gray-500 mb-1">チェックを入れた項目は「稼働日」として計算されます。</p>
            <p className="text-[10px] text-red-500 mb-2">※ 途中で変更された場合の動作保証はありません</p>

            <div className="space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={settings.workdayConfig?.saturday ?? false} // Default false if undefined
                        onChange={(e) => onChange({
                            ...settings,
                            workdayConfig: { ...(settings.workdayConfig || DEFAULT_SETTINGS.workdayConfig), saturday: e.target.checked }
                        })}
                        className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">土曜日</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={settings.workdayConfig?.sunday ?? false}
                        onChange={(e) => onChange({
                            ...settings,
                            workdayConfig: { ...(settings.workdayConfig || DEFAULT_SETTINGS.workdayConfig), sunday: e.target.checked }
                        })}
                        className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">日曜日</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={settings.workdayConfig?.holidays ?? false}
                        onChange={(e) => onChange({
                            ...settings,
                            workdayConfig: { ...(settings.workdayConfig || DEFAULT_SETTINGS.workdayConfig), holidays: e.target.checked }
                        })}
                        className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">祝日（日本の祝日）</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={settings.workdayConfig?.custom ?? false}
                        onChange={(e) => onChange({
                            ...settings,
                            workdayConfig: { ...(settings.workdayConfig || DEFAULT_SETTINGS.workdayConfig), custom: e.target.checked }
                        })}
                        className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">カスタム休日</span>
                </label>
            </div>
        </div>
    </div>
);

export const AssigneeSettingsTab: React.FC<{
    settings: AppSettings;
    onChange: (newMap: Record<string, number>) => void;
}> = ({ settings, onChange }) => {
    const assigneeMap = settings.assigneeColorMap || {};
    const assignees = Object.keys(assigneeMap).sort();

    return (
        <div className="space-y-4">
            <p className="text-sm text-gray-500 mb-2">
                担当者ごとに設定されたカラーパレット番号を変更できます。<br />
                新しい担当者はタスクが作成された際に自動的に追加されます。
            </p>
            {assignees.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed rounded-xl bg-gray-50 text-gray-400">
                    <UserCircle size={48} className="mx-auto mb-2 opacity-20" />
                    <p className="text-sm">担当データがまだありません</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {assignees.map(name => {
                        const colorIndex = assigneeMap[name];
                        const color = (settings.assigneePalette || DEFAULT_SETTINGS.assigneePalette)[colorIndex % 20];
                        return (
                            <div key={name} className="flex items-center gap-4 p-3 border rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-gray-900 truncate">{name}</p>
                                    <p className="text-[10px] text-gray-500">パレット番号: {colorIndex + 1}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 border rounded-lg px-2 py-1 bg-gray-50">
                                        <span className="text-xs text-gray-400 font-mono">No.</span>
                                        <input
                                            type="number"
                                            min="1"
                                            max="20"
                                            value={colorIndex + 1}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value);
                                                if (!isNaN(val)) {
                                                    const newIndex = Math.max(0, Math.min(19, val - 1));
                                                    onChange({ ...assigneeMap, [name]: newIndex });
                                                }
                                            }}
                                            className="w-12 bg-transparent border-0 text-right text-sm font-bold focus:ring-0 outline-none p-0"
                                        />
                                    </div>
                                    <div
                                        className="w-10 h-10 rounded-lg border shadow-inner flex items-center justify-center relative overflow-hidden"
                                        style={{ backgroundColor: color.bg, borderColor: color.border }}
                                    >
                                        <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: color.bar }}></div>
                                        <span className="text-[10px] font-bold" style={{ color: color.bar }}>色</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export const PaletteSettingsTab: React.FC<{
    palette: ColorSet[];
    onChange: (index: number, value: string) => void;
}> = ({ palette, onChange }) => (
    <div className="space-y-4">
        <p className="text-sm text-gray-500 mb-2">
            担当者に割り当てられる20色のカラーパレットを編集します。<br />
            メインカラーを選択すると、背景色と枠線色が自動的に生成されます。
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {palette.map((color, index) => (
                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg bg-gray-50">
                    <span className="text-xs font-mono text-gray-400 w-6">{index + 1}</span>
                    <div className="flex flex-col gap-2 flex-1">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-700">メインカラー</label>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-gray-400">{color.bar}</span>
                                <input
                                    type="color"
                                    value={color.bar}
                                    onChange={(e) => onChange(index, e.target.value)}
                                    className="w-8 h-8 p-0 border-0 rounded cursor-pointer shadow-sm"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="w-16 h-12 rounded border flex items-center justify-center relative shadow-sm" style={{ backgroundColor: color.bg, borderColor: color.border }}>
                        <div className="h-full absolute left-0 top-0" style={{ width: '50%', backgroundColor: color.bar }}></div>
                        <span className="relative z-10 text-[10px] font-medium drop-shadow-md" style={{ color: color.textColor }}>Text</span>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

export const CalendarSettingsTab: React.FC<{
    settings: AppSettings;
    newHoliday: string;
    onNewHolidayChange: (val: string) => void;
    holidayError: string | null;
    onAddHoliday: () => void;
    onRemoveHoliday: (date: string) => void;
    onHolidayColorChange: (field: keyof AppSettings['holidayColors'], value: string) => void;
    onResetHolidayColors: () => void;
    newEvent: string;
    onNewEventChange: (val: string) => void;
    eventError: string | null;
    onAddEvent: () => void;
    onRemoveEvent: (date: string) => void;
    onEventColorChange: (field: keyof AppSettings['eventColors'], value: string) => void;
    onResetEventColors: () => void;
}> = ({
    settings, newHoliday, onNewHolidayChange, holidayError, onAddHoliday, onRemoveHoliday, onHolidayColorChange, onResetHolidayColors,
    newEvent, onNewEventChange, eventError, onAddEvent, onRemoveEvent, onEventColorChange, onResetEventColors
}) => (
        <div className="space-y-8">
            {/* Holidays Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-red-100 rounded-sm border border-red-200"></div>
                        <h3 className="text-base font-bold text-gray-800">休日・祝日設定</h3>
                    </div>
                    <Button variant="secondary" size="sm" onClick={onResetHolidayColors} icon={<RotateCcw size={12} />} className="text-xs">
                        デフォルトに戻す
                    </Button>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold text-gray-500 uppercase">表示色設定</h4>
                        <span className="text-[10px] text-gray-400">文字色はヘッダー背景から自動生成</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between bg-white p-2 rounded border">
                                <label className="text-sm text-gray-700">ヘッダー背景</label>
                                <input type="color" value={settings.holidayColors.headerBg} onChange={(e) => onHolidayColorChange('headerBg', e.target.value)} className="w-8 h-6 p-0 border-0 rounded cursor-pointer" />
                            </div>
                            <div className="flex items-center justify-between bg-white p-2 rounded border">
                                <label className="text-sm text-gray-700">グリッド背景</label>
                                <input type="color" value={settings.holidayColors.gridBg} onChange={(e) => onHolidayColorChange('gridBg', e.target.value)} className="w-8 h-6 p-0 border-0 rounded cursor-pointer" />
                            </div>
                        </div>
                        <div className="border rounded bg-white p-2 flex flex-col items-center justify-center gap-1" style={{ backgroundColor: settings.holidayColors.headerBg }}>
                            <span className="text-sm font-bold" style={{ color: settings.holidayColors.dateText }}>24</span>
                            <span className="text-xs" style={{ color: settings.holidayColors.weekdayText }}>祝日</span>
                            <div className="text-[10px] text-gray-400 bg-white/80 px-1 rounded mt-1">プレビュー</div>
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">カスタム休日</h4>
                    <div className="flex flex-col gap-2 mb-3">
                        <div className="flex gap-2">
                            <input
                                type="date"
                                value={newHoliday}
                                onChange={(e) => onNewHolidayChange(e.target.value)}
                                className={`flex-1 px-3 py-2 border rounded-lg text-sm ${holidayError ? 'border-red-500 focus:ring-red-200' : 'border-gray-300'}`}
                            />
                            <Button onClick={onAddHoliday} disabled={!newHoliday} icon={<Plus size={16} />}>追加</Button>
                        </div>
                        {holidayError && (
                            <div className="flex items-center gap-1 text-red-500 text-xs px-1">
                                <AlertCircle size={12} />
                                <span>{holidayError}</span>
                            </div>
                        )}
                    </div>
                    <div className="border rounded-lg overflow-hidden max-h-32 overflow-y-auto bg-white">
                        {settings.customHolidays.length === 0 ? (
                            <div className="p-3 text-center text-xs text-gray-400">設定なし</div>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {settings.customHolidays.map(date => (
                                    <li key={date} className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 text-sm">
                                        <span className="font-mono text-gray-700">{date}</span>
                                        <button onClick={() => onRemoveHoliday(date)} className="text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* Events Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-yellow-100 rounded-sm border border-yellow-200"></div>
                        <h3 className="text-base font-bold text-gray-800">イベント日設定</h3>
                    </div>
                    <Button variant="secondary" size="sm" onClick={onResetEventColors} icon={<RotateCcw size={12} />} className="text-xs">
                        デフォルトに戻す
                    </Button>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold text-gray-500 uppercase">表示色設定</h4>
                        <span className="text-[10px] text-gray-400">文字色はヘッダー背景から自動生成</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between bg-white p-2 rounded border">
                                <label className="text-sm text-gray-700">ヘッダー背景</label>
                                <input type="color" value={settings.eventColors?.headerBg || '#fef9c3'} onChange={(e) => onEventColorChange('headerBg', e.target.value)} className="w-8 h-6 p-0 border-0 rounded cursor-pointer" />
                            </div>
                            <div className="flex items-center justify-between bg-white p-2 rounded border">
                                <label className="text-sm text-gray-700">グリッド背景</label>
                                <input type="color" value={settings.eventColors?.gridBg || '#fefce8'} onChange={(e) => onEventColorChange('gridBg', e.target.value)} className="w-8 h-6 p-0 border-0 rounded cursor-pointer" />
                            </div>
                        </div>
                        <div className="border rounded bg-white p-2 flex flex-col items-center justify-center gap-1" style={{ backgroundColor: settings.eventColors?.headerBg || '#fef9c3' }}>
                            <span className="text-sm font-bold" style={{ color: settings.eventColors?.dateText || '#ca8a04' }}>15</span>
                            <span className="text-xs" style={{ color: settings.eventColors?.weekdayText || '#eab308' }}>催事</span>
                            <div className="text-[10px] text-gray-400 bg-white/80 px-1 rounded mt-1">プレビュー</div>
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">カスタムイベント日</h4>
                    <div className="flex flex-col gap-2 mb-3">
                        <div className="flex gap-2">
                            <input
                                type="date"
                                value={newEvent}
                                onChange={(e) => onNewEventChange(e.target.value)}
                                className={`flex-1 px-3 py-2 border rounded-lg text-sm ${eventError ? 'border-red-500 focus:ring-red-200' : 'border-gray-300'}`}
                            />
                            <Button onClick={onAddEvent} disabled={!newEvent} icon={<Plus size={16} />}>追加</Button>
                        </div>
                        {eventError && (
                            <div className="flex items-center gap-1 text-red-500 text-xs px-1">
                                <AlertCircle size={12} />
                                <span>{eventError}</span>
                            </div>
                        )}
                    </div>
                    <div className="border rounded-lg overflow-hidden max-h-32 overflow-y-auto bg-white">
                        {(!settings.customEvents || settings.customEvents.length === 0) ? (
                            <div className="p-3 text-center text-xs text-gray-400">設定なし</div>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {settings.customEvents.map(date => (
                                    <li key={date} className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 text-sm">
                                        <span className="font-mono text-gray-700">{date}</span>
                                        <button onClick={() => onRemoveEvent(date)} className="text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );



export const ManualTab: React.FC = () => (
    <div className="space-y-6 text-gray-700">
        <div>
            <h3 className="text-lg font-bold flex items-center gap-2 mb-3 pb-2 border-b">
                <BookOpen size={20} className="text-blue-500" />
                GanttMalti 簡易マニュアル
            </h3>

            <section className="mb-6">
                <h4 className="font-bold text-gray-900 mb-2">1. 基本操作</h4>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                    <li><span className="font-semibold">タスクの追加:</span> ヘッダー右側の「新規」ボタン、またはリスト下の「最初のタスクを作成」から行います。</li>
                    <li><span className="font-semibold">マイルストーン:</span> 新規作成・編集時に「マイルストーン」を選択すると、期間を持たないポイント（〆切など）を設定できます。</li>
                    <li><span className="font-semibold">タスクの編集:</span> ガントチャート上のバーやリストをダブルクリックします。</li>
                    <li><span className="font-semibold">タスクの移動:</span> バーをドラッグして日程を変更できます。</li>
                    <li><span className="font-semibold">期間変更:</span> バーの両端をドラッグして期間を伸縮します。</li>
                    <li><span className="font-semibold">進捗変更:</span> バー下部の白いノブをドラッグして進捗率を変更します。</li>
                </ul>
            </section>

            <section className="mb-6">
                <h4 className="font-bold text-gray-900 mb-2">2. 高度な操作</h4>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                    <li><span className="font-semibold">複数選択:</span> Ctrlキー（MacはCmdキー）を押しながらクリックで複数選択、Shiftキーで範囲選択が可能です。</li>
                    <li><span className="font-semibold">一括移動:</span> 複数選択した状態でドラッグすると、選択したすべてのタスクを相対位置を保ったまま移動できます。</li>
                    <li><span className="font-semibold">リスト並び替え:</span> 「リスト順」モード時、左端のグリップアイコンをドラッグしてタスクの順序を変更できます。</li>
                </ul>
            </section>

            <section className="mb-6">
                <h4 className="font-bold text-gray-900 mb-2">3. 表示・整理</h4>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                    <li><span className="font-semibold">表示モード:</span> ヘッダーの「日・週・月」で切り替えます。</li>
                    <li><span className="font-semibold">担当者順:</span> 担当者ごとに自動でグループ化します（このモードでは並び替え不可）。</li>
                </ul>
            </section>

            <section className="mb-6">
                <h4 className="font-bold text-gray-900 mb-2">4. データ管理・設定</h4>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                    <li><span className="font-semibold">稼働日設定:</span> 「一般」タブで、土日・祝日・カスタム休日を稼働日とするか（工数計算に含めるか）を設定できます。</li>
                    <li><span className="font-semibold">Undo/Redo:</span> キーボードの <kbd className="px-1 py-0.5 border rounded bg-gray-50 text-[10px]">Ctrl+Z</kbd>（元に戻す）、<kbd className="px-1 py-0.5 border rounded bg-gray-50 text-[10px]">Ctrl+Y</kbd>（やり直し）で行えます。</li>
                    <li><span className="font-semibold">ファイルの保存・更新:</span> JSONインポート後はヘッダーにファイル名が表示され、手動での「上書き保存」や「リロード」が可能になります。</li>
                    <li><span className="font-semibold">オートセーブ:</span> 設定でONにすると、変更時に自動的にインポート元のファイルを上書き保存します。</li>
                    <li><span className="font-semibold">オートリロード:</span> 設定でONにすると、外部でファイルが更新された際に自動的に最新の状態を読み込みます。</li>
                    <li><span className="font-semibold">一時保存:</span> 「一時保存」ボタンでスナップショットを作成し、後で復元できます。</li>
                    <li><span className="font-semibold">インポート/エクスポート:</span> JSON形式でのバックアップ、PDF形式での画像保存が可能です。</li>
                </ul>
            </section>


        </div>
    </div>
);

export const FileSettingsTab: React.FC<{
    settings: AppSettings;
    onChange: (settings: AppSettings) => void;
    onExportJSON: () => void;
    onImportClick: () => void;
    onDeleteAll: () => void;
}> = ({ settings, onChange, onExportJSON, onImportClick, onDeleteAll }) => (
    <div className="space-y-6">
        <div className="bg-white border rounded-lg p-4 space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <Download size={18} className="text-blue-500" />
                データの保存と復元
            </h3>
            <p className="text-xs text-gray-500">
                現在のタスクデータと設定（祝日、カラー設定など）をJSON形式でエクスポートしたり、以前保存したファイルをインポートしたりできます。
            </p>
            <div className="flex gap-3">
                <Button variant="secondary" onClick={onExportJSON} icon={<Upload size={16} />}>JSONへ保存</Button>
                <Button variant="secondary" onClick={onImportClick} icon={<Download size={16} />}>JSONから読込</Button>
            </div>
        </div>

        <div className="bg-red-50 border border-red-100 rounded-lg p-4 space-y-4">
            <h3 className="text-sm font-bold text-red-800 flex items-center gap-2">
                <Trash2 size={18} />
                データの初期化
            </h3>
            <p className="text-xs text-red-700">
                全てのタスクデータを削除し、アプリケーション設定（プロジェクト名、カラーパレット、休日・イベント設定など）を全て初期状態に戻します。
                <br /><strong>※タスクは直後に元に戻す（Ctrl+Z）で戻せますが、設定とファイルの接続は元に戻せません。</strong>
            </p>
            <Button variant="danger" onClick={onDeleteAll} icon={<Trash2 size={16} />}>全てのデータを削除（初期化）</Button>
        </div>
    </div>
);
