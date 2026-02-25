import React from 'react';
import { Button } from './Button';
import { Task, ViewMode } from '../types';
import { Calendar, Settings, Radio, List, Users, RotateCcw, RotateCw, Camera, FileDown, Upload, Download, Trash2, Plus, Save, RefreshCw, XCircle, Unlock } from 'lucide-react';

interface ToolbarProps {
  appName: string;
  tasks: Task[];
  totalWorkdays?: number;
  viewMode: ViewMode;
  groupBy: 'default' | 'assignee';
  onChangeGroupBy: (mode: 'default' | 'assignee') => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenSettings: () => void;
  onOpenSnapshot: () => void;
  onExportPDF: () => void;
  onExportJSON: () => void;
  onImportClick: () => void;
  onDeleteAll: () => void;
  onNewTask: () => void;
  // File System Access API
  fileName: string | null;
  onSaveFile: () => void;
  onReloadFile: () => void;
  onDisconnectFile: () => void;
  isPermissionRequired: boolean;
  onPermissionRequest: () => void;
  toast: { message: string; visible: boolean };
}

export const Toolbar: React.FC<ToolbarProps> = ({
  appName,
  tasks,
  totalWorkdays,
  viewMode,
  groupBy,
  onChangeGroupBy,
  onChangeViewMode,
  onOpenSettings,
  onOpenSnapshot,
  onExportPDF,
  onExportJSON,
  onImportClick,
  onDeleteAll,
  onNewTask,
  fileName,
  onSaveFile,
  onReloadFile,
  onDisconnectFile,
  isPermissionRequired,
  onPermissionRequest,
  toast
}) => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm gap-4">
      {/* Left Section: App Name & Workdays */}
      <div className="flex items-center gap-3 flex-1 min-w-max">
        <div className="bg-blue-600 p-2 rounded-lg"><Calendar className="text-white h-5 w-5" /></div>
        <div><h1 className="text-xl font-bold text-gray-900 tracking-tight">{appName}</h1><p className="text-xs text-gray-500">プロジェクト工程管理</p></div>
        {totalWorkdays !== undefined && (
          <div className="hidden lg:flex ml-4 px-3 py-1 bg-blue-50 text-blue-700 text-sm font-semibold rounded-full border border-blue-100 items-center shadow-sm">
            稼働日計: {totalWorkdays}日
          </div>
        )}
      </div>

      <div className="flex items-center justify-center flex-1 gap-4">
        {/* Layout Spacer to balance the New button on the right */}
        <div className="w-[114px] hidden lg:block"></div>

        {fileName ? (
          <div className="flex items-center gap-1 bg-blue-50/50 p-1 rounded-lg border border-blue-100 shadow-sm animate-in fade-in slide-in-from-top-1 duration-300">
            <button
              onClick={onImportClick}
              className="p-1.5 text-blue-600 hover:bg-white hover:shadow-sm rounded-md transition-all mr-1 border-r border-blue-100 pr-2 rounded-r-none"
              title="別のJSONファイルをインポート"
            >
              <Download size={14} />
            </button>
            <div className="px-2 py-1 flex items-center gap-1.5 max-w-[200px]">
              <span className="text-blue-500 shrink-0">📄</span>
              <span className="text-xs font-bold text-blue-800 truncate" title={fileName}>{fileName}</span>
            </div>

            {isPermissionRequired ? (
              <Button
                variant="primary"
                size="sm"
                onClick={onPermissionRequest}
                icon={<Unlock size={14} />}
                className="!py-1 !px-2 bg-amber-500 hover:bg-amber-600 border-none animate-pulse text-[10px]"
              >
                再ログイン
              </Button>
            ) : (
              <div className="flex gap-0.5 px-0.5 border-l border-blue-100 ml-1 relative">
                <button
                  onClick={onSaveFile}
                  className="p-1.5 text-blue-600 hover:bg-white hover:shadow-sm rounded-md transition-all"
                  title="上書き保存"
                >
                  <Save size={14} />
                </button>
                <button
                  onClick={onReloadFile}
                  className="p-1.5 text-green-600 hover:bg-white hover:shadow-sm rounded-md transition-all"
                  title="最新の状態に更新"
                >
                  <RefreshCw size={14} />
                </button>

                {/* Minimal Inline Toast (Overlay - Right) */}
                <div className={`absolute left-full ml-3 top-1/2 -translate-y-1/2 transition-all duration-300 pointer-events-none z-[100] ${toast.visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'}`}>
                  {toast.message.includes('保存') ? (
                    <div className="bg-blue-50 text-blue-700 text-[10px] font-bold whitespace-nowrap px-2.5 py-1 rounded shadow-sm border border-blue-100 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                      {toast.message}
                    </div>
                  ) : (
                    <div className="bg-green-50 text-green-700 text-[10px] font-bold whitespace-nowrap px-2.5 py-1 rounded shadow-sm border border-green-100 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
                      {toast.message}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={onImportClick}
            icon={<Download size={16} />}
            title="JSONからインポート"
            className="border-dashed border-2 hover:border-blue-400 hover:bg-blue-50 transition-all font-bold px-6"
          >
            JSONインポート
          </Button>
        )}

        <Button
          onClick={onNewTask}
          icon={<Plus size={16} />}
          className="px-10 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
        >
          新規
        </Button>
      </div>

      {/* Right Section: Settings, Modes, Actions */}
      <div className="flex items-center gap-2 justify-end flex-1 min-w-max">
        <Button variant="secondary" size="sm" onClick={onOpenSettings} icon={<Settings size={16} />} title="設定" />

        <div className="flex bg-gray-100 p-1 rounded-lg shrink-0">
          <button onClick={() => onChangeGroupBy('default')} className={`p-1.5 rounded-md transition-all ${groupBy === 'default' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`} title="リスト順"><List size={16} /></button>
          <button onClick={() => onChangeGroupBy('assignee')} className={`p-1.5 rounded-md transition-all ${groupBy === 'assignee' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`} title="担当者順"><Users size={16} /></button>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg shrink-0">
          {(['Day', 'Week', 'Month'] as ViewMode[]).map((mode) => (
            <button key={mode} onClick={() => onChangeViewMode(mode)} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === mode ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{mode === 'Day' ? '日' : mode === 'Week' ? '週' : '月'}</button>
          ))}
        </div>

        <Button variant="secondary" size="sm" onClick={onOpenSnapshot} icon={<Camera size={16} />} title="スナップショット管理">一時保存</Button>
        <Button variant="secondary" size="sm" onClick={onExportPDF} icon={<FileDown size={16} />} title="PDFとして保存">PDF</Button>

        <div className="flex gap-2 shrink-0 pl-2 ml-2 border-l border-gray-200">
          {tasks.length > 0 && <Button variant="danger" size="sm" onClick={onDeleteAll} icon={<Trash2 size={16} />}>全削除</Button>}
        </div>
      </div>
    </header>
  );
};
