import React, { useState, useMemo, useRef, useCallback } from 'react';
import { GanttChart } from './components/GanttChart';
import { TaskForm } from './components/TaskForm';
import { Button } from './components/Button';
import { ConfirmDialog } from './components/ConfirmDialog';
import { SnapshotDialog } from './components/SnapshotDialog';
import { SettingsDialog } from './components/SettingsDialog';
import { ProgressDialog } from './components/ProgressDialog';
import { Toolbar } from './components/Toolbar';
import { Task, ViewMode, Snapshot, AppSettings } from './types';
import { getTimelineRange, generateId, formatDate, DEFAULT_SETTINGS, calculateWorkdays, calculateEndDate, parseDate, validateGanttData, getPaletteColor, buildSaveData, decideAutoReload, conflictBackupName } from './utils';
import { addDays } from './dateUtils'; // Add this
import { isFileSystemAccessSupported } from './utils/fileUtils';

import { useGanttExport } from './hooks/useGanttExport';
import { useAppPersistence } from './hooks/useAppPersistence';
import { useSidebarResize } from './hooks/useSidebarResize';
import { useTaskViewModel } from './hooks/useTaskViewModel';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useFileSystem } from './hooks/useFileSystem';
import { useAssigneeColors } from './hooks/useAssigneeColors';
import { useSnapshots } from './hooks/useSnapshots';
import { useConfirmDialog } from './hooks/useConfirmDialog';
import { SidebarRow } from './components/gantt/SidebarRow';
import { Plus, Download, CheckCircle2, AlertTriangle } from 'lucide-react';


const INITIAL_TASKS: Task[] = [
  { id: '1', name: '市場調査', assignee: '佐藤', startDate: formatDate(new Date()), endDate: formatDate(addDays(new Date(), 4)), progress: 100 },
  { id: '2', name: 'プロトタイプ作成', assignee: '鈴木', startDate: formatDate(addDays(new Date(), 2)), endDate: formatDate(addDays(new Date(), 8)), progress: 45 },
  { id: '3', name: 'クライアント確認', assignee: '田中', startDate: formatDate(addDays(new Date(), 9)), endDate: formatDate(addDays(new Date(), 12)), progress: 0 },
];


// 非対応ブラウザ判定はフック呼び出し前に分岐させる（Rules of Hooks 違反を避けるためコンポーネントを分離）
const App: React.FC = () => {
  if (!isFileSystemAccessSupported()) {
    return (
      <div className="flex flex-col h-screen bg-gray-50 items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-red-200 max-w-lg text-center">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">ブラウザが対応していません</h1>
          <p className="text-gray-600 mb-6 leading-relaxed">
            GanttMalti は、ローカルファイルへの直接上書き保存を行うために<br />
            <strong>File System Access API</strong> を使用しています。<br /><br />
            現在お使いのブラウザ（FirefoxやSafariなど）はこの機能に完全に対応していないため、アプリケーションをご利用いただけません。
          </p>
          <div className="bg-gray-100 p-4 rounded-lg text-sm text-gray-700">
            <strong>推奨ブラウザ:</strong>
            <ul className="list-disc list-inside mt-2 text-left w-max mx-auto text-gray-800">
              <li>Google Chrome (デスクトップ最新版)</li>
              <li>Microsoft Edge (デスクトップ最新版)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }
  return <GanttApp />;
};

const GanttApp: React.FC = () => {
  // --- 1. Core Logic (Persistence & State) ---
  const {
    tasks, setTasks, undo, redo, canUndo, canRedo, settings, setAppSettings
  } = useAppPersistence(INITIAL_TASKS);

  const isSavingRef = useRef(false);
  const lastSavedDataRef = useRef<string>('');
  const isInitialLoadRef = useRef(true); // 初回の実行をスキップするためのフラグ
  const skipAutoSaveUntilRef = useRef<number>(0); // 指定時刻までオートセーブをスキップ
  const isImportingRef = useRef(false); // インポート処理中（ダイアログ待機含む）フラグ
  const isReloadingRef = useRef(false); // オートリロード実行中フラグ
  const lastEditAtRef = useRef<number>(0); // 最後に利用者が編集した時刻（オートリロードの保留判定用）

  // Apply Font Size
  React.useEffect(() => {
    const root = document.documentElement;
    const sizes = { small: '100%', medium: '112.5%', large: '125%' };
    root.style.fontSize = sizes[settings.fontSize as keyof typeof sizes] || '100%';
  }, [settings.fontSize]);

  // --- Assignee Color Mapping Logic ---
  useAssigneeColors({ tasks, settings, setAppSettings });


  // --- 2. Custom Hooks for UI Logic ---
  const {
    sidebarWidth, isResizingSidebar, handleResizeStart
  } = useSidebarResize(400);

  const {
    groupBy, setGroupBy, toggleGroup, displayItems,
    draggedTaskIndex, draggingTasks, draggingTaskIds, handleDragStart, handleDragOver, handleDragEnd,
    selectedTaskIds, toggleTaskSelection, selectTask, clearSelection
  } = useTaskViewModel({ tasks, setTasks, settings });

  useKeyboardShortcuts({ undo, redo });



  // --- 4. UI State ---
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('Day');
  const [isSnapshotDialogOpen, setIsSnapshotDialogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // --- 5. File Export/Import Hook ---
  const {
    fileInputRef, exportContainerRef, taskListRef, ganttChartRef,
    pendingImportTasks, setPendingImportTasks, pendingSettings, setPendingSettings,
    handleExportJSON, handleExportPDF, isExportingPDF, handleFileChange
  } = useGanttExport({ settings, tasks, setTasks, sidebarWidth });

  const { confirmDialog, openConfirm, closeConfirm } = useConfirmDialog();
  const { snapshots, handleCreateSnapshot: createSnapshotBase, handleDeleteSnapshot } = useSnapshots();
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, visible: true });
    toastTimerRef.current = setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 3000);
  }, []);


  const {
    handle,
    fileName,
    isPermissionRequired,
    pickFile,
    saveFile,
    reloadFile,
    requestPermission,
    disconnectFile,
    checkFileUpdate
  } = useFileSystem();

  // 初期読み込み時のデータ同期（オートセーブ抑制のため）
  React.useEffect(() => {
    if (tasks.length > 0) {
      lastSavedDataRef.current = JSON.stringify(buildSaveData(tasks, settings));
    }
  }, []); // 初回マウント時のみ実行

  const handleFileSystemImport = async () => {
    try {
      isImportingRef.current = true; // オートセーブを一時ロック
      const result = await pickFile(settings);
      if (result) {
        // 設定がある場合は一時保存し、ダイアログに渡す
        setPendingImportTasks(result.tasks);
        setPendingSettings(result.settings);

        openConfirm('import', {
          importTasks: result.tasks,
          importSettings: result.settings || undefined
        });
      } else {
        isImportingRef.current = false; // キャンセル時はロック解除
      }
    } catch (error: any) {
      isImportingRef.current = false; // エラー時もロック解除
      handleImportError(error.message);
    }
  };


  const handleFileSystemSave = useCallback(async (isAutoArg: boolean | React.MouseEvent = false) => {
    if (!handle || isSavingRef.current) return;

    // 引数がイベントオブジェクトの場合は手動保存（isAuto = false）として扱う
    const isAuto = isAutoArg === true;

    const dataToSave = buildSaveData(tasks, settings);

    const dataJson = JSON.stringify(dataToSave);
    if (isAuto && dataJson === lastSavedDataRef.current) {
      return; // No changes
    }

    try {
      isSavingRef.current = true;

      // 保存直前のバリデーション
      try {
        validateGanttData(dataToSave, settings);
      } catch (valError: any) {
        handleImportError(`保存データの検証に失敗しました: ${valError.message}`);
        return;
      }

      const exportData = {
        ...dataToSave,
        exportedAt: new Date().toISOString()
      };

      const success = await saveFile(exportData);
      if (success) {
        lastSavedDataRef.current = dataJson;
        showToast('保存完了');
      }
    } catch (error: any) {
      if (error.message === 'FILE_CONFLICT' && isAuto && settings.autoReload) {
        // オートリロードが外部の内容を読み込み、手元の編集はスナップショットへ退避する
        console.warn('Auto-save skipped: file was updated externally.');
      } else if (error.message === 'FILE_CONFLICT') {
        handleImportError('他のユーザーによってファイルが更新されています。コンフリクトを避けるため、一度「リロード」してから再度保存してください。');
      } else {
        if (!isAuto) {
          handleImportError(`保存に失敗しました: ${error.message}`);
        } else {
          console.error('Auto-save failed:', error);
        }
      }
    } finally {
      isSavingRef.current = false;
    }
  }, [handle, settings, tasks, saveFile, showToast]);

  const handleImportError = useCallback((msg: string) => {
    openConfirm('error', { errorMessage: msg });
  }, [openConfirm]);

  const handleImportSuccess = useCallback((itasks: Task[], isettings: AppSettings | null) => {
    isImportingRef.current = true; // オートセーブをロック
    setPendingImportTasks(itasks);
    setPendingSettings(isettings);

    openConfirm('import', {
      importTasks: itasks,
      importSettings: isettings || undefined
    });
  }, [openConfirm]);

  const handleFileSystemReload = useCallback(async () => {
    try {
      const result = await reloadFile(settings);
      if (result) {
        // リロード成功時に最後の保存状態を更新
        lastSavedDataRef.current = JSON.stringify(buildSaveData(result.tasks, result.settings || settings));
        skipAutoSaveUntilRef.current = Date.now() + 1000; // 1秒間スキップ

        setTasks(result.tasks);
        if (result.settings) {
          setAppSettings(result.settings);
        }

        showToast('更新完了');
      }
    } catch (error: any) {
      handleImportError(`リロードに失敗しました: ${error.message}`);
    }
  }, [reloadFile, settings, setTasks, setAppSettings, showToast, handleImportError]);

  // オートセーブの実行 (デバウンス)
  React.useEffect(() => {
    // 起動直後（マウント時）の実行はスキップする
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      return;
    }

    // リロード・インポート直後の反映は利用者の編集ではない
    if (!isImportingRef.current && Date.now() >= skipAutoSaveUntilRef.current) {
      lastEditAtRef.current = Date.now();
    }

    if (settings.autoSave && handle && !isPermissionRequired) {
      // ロック中、または冷却期間中の場合はスキップ
      if (isImportingRef.current || Date.now() < skipAutoSaveUntilRef.current) {
        return;
      }

      const timer = setTimeout(() => {
        handleFileSystemSave(true);
      }, 500); // 0.5秒待機
      return () => clearTimeout(timer);
    }
  }, [tasks, settings, handle, isPermissionRequired]); // handleFileSystemSave を除外（ループ防止）

  // オートリロードの監視 (0.5秒毎)
  React.useEffect(() => {
    const timer = setInterval(async () => {
      // 保存中、または権限不足、またはオートリロードOFFの場合はスキップ
      if (isSavingRef.current || isReloadingRef.current || isPermissionRequired || !handle || !settings.autoReload) return;

      const isUpdated = await checkFileUpdate();
      if (isUpdated) {
        const currentDataJson = JSON.stringify(buildSaveData(tasks, settings));
        const hasUnsavedChanges = lastSavedDataRef.current !== '' && currentDataJson !== lastSavedDataRef.current;
        const action = decideAutoReload(hasUnsavedChanges, Date.now(), lastEditAtRef.current);
        if (action === 'wait') return; // 編集直後はオートセーブに任せて待つ

        isReloadingRef.current = true; // 読み込み中に次の周期が重ねて退避・読み込みしないようにする
        try {
          const backupName = conflictBackupName(new Date());
          if (action === 'backupAndReload') {
            createSnapshotBase(backupName, tasks);
          }

          await handleFileSystemReload();

          if (action === 'backupAndReload') {
            showToast(`外部の更新を読み込みました。編集中の内容はスナップショット「${backupName}」に退避しました。`);
          }
        } finally {
          isReloadingRef.current = false;
        }
      }
    }, 500);

    return () => clearInterval(timer);
  }, [handle, isPermissionRequired, settings.autoReload, checkFileUpdate, tasks, settings, handleFileSystemReload, createSnapshotBase, showToast]);


  // --- 6. Dialog & Snapshot Logic ---
  // We use confirmDialog/openConfirm defined above to avoid block-scope errors



  // Update multiple tasks (for bulk drag)
  const handleTasksUpdate = (updatedTasks: Task[]) => {
    const newTasks = [...tasks];
    updatedTasks.forEach(updated => {
      const idx = newTasks.findIndex(t => t.id === updated.id);
      if (idx !== -1) {
        newTasks[idx] = updated;
      }
    });
    setTasks(newTasks);
  };




  const handleSaveSettings = (newSettings: AppSettings) => {
    const oldUnit = settings.minDayUnit || 1;
    const newUnit = newSettings.minDayUnit || 1;

    // Fractional -> Integer Mode Switching
    if (oldUnit < 1 && newUnit >= 1) {
      const updatedTasks = tasks.map((task) => {
        const currentWorkdays = calculateWorkdays(
          parseDate(task.startDate),
          parseDate(task.endDate),
          settings,
          task.startTime,
          task.endTime
        );

        // Round up to integer
        const newWorkdays = Math.ceil(currentWorkdays);

        // Recalculate End Date based on new workdays, forcing AM start (Full day)
        const { date: newEndDate } = calculateEndDate(
          parseDate(task.startDate),
          newWorkdays,
          newSettings,
          'AM'
        );

        return {
          ...task,
          workdays: newWorkdays,
          startTime: 'AM' as const,
          endTime: 'PM' as const,
          endDate: formatDate(newEndDate)
        };
      });
      setTasks(updatedTasks);
    }

    setAppSettings(newSettings);
  };

  // --- Event Handlers (Remaining logic not extracted yet) ---

  // Task Manipulation
  const handleSaveTask = (taskOrTasks: Task | Task[]) => {
    if (Array.isArray(taskOrTasks)) {
      // Bulk create
      setTasks([...tasks, ...taskOrTasks]);
    } else {
      // Single create or update
      if (editingTask) setTasks(tasks.map(t => t.id === taskOrTasks.id ? taskOrTasks : t));
      else setTasks([...tasks, taskOrTasks]);
    }
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const handleDuplicateTask = (id: string) => {
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const newTask = { ...tasks[idx], id: generateId(), name: `${tasks[idx].name} (コピー)` };
    const newTasks = [...tasks];
    newTasks.splice(idx + 1, 0, newTask);
    setTasks(newTasks);
  };

  // Snapshot Actions
  const handleCreateSnapshot = (name: string) => {
    createSnapshotBase(name, tasks);
  };

  const closeConfirmWithReset = useCallback(() => {
    isImportingRef.current = false;
    closeConfirm();
  }, [closeConfirm]);

  // Confirm Actions
  const executeConfirmAction = () => {
    const { type, taskId, snapshot } = confirmDialog;
    let failed = false;

    try {
      if (type === 'all') {
        setTasks([]);
        setAppSettings(structuredClone(DEFAULT_SETTINGS));
        disconnectFile();
      }
      else if (type === 'single' && taskId) {
        setTasks(tasks.filter(t => t.id !== taskId));
      }
      else if (type === 'import') {
        const itasks = (confirmDialog.importTasks || pendingImportTasks) as Task[];
        const isettings = (confirmDialog.importSettings as AppSettings) || pendingSettings || settings;

        if (!itasks || !Array.isArray(itasks)) {
          throw new Error('インポートするデータが見当たらないか、形式が正しくありません。');
        }

        // インポートデータに稼働日を補完
        const augmentedTasks = itasks.map(t => ({
          ...t,
          workdays: t.workdays ?? calculateWorkdays(parseDate(t.startDate), parseDate(t.endDate), isettings, t.startTime || 'AM', t.endTime || 'PM')
        }));

        // 1. 同期用データ作成
        const dataToSync = {
          appName: isettings.appName,
          settings: isettings,
          tasks: augmentedTasks
        };
        const syncJson = JSON.stringify(dataToSync);

        // 2. 内部フラグ・同期状態の更新
        lastSavedDataRef.current = syncJson;
        skipAutoSaveUntilRef.current = Date.now() + 2000;
        isImportingRef.current = false;

        // 3. 状態の反映 (React state)
        setTasks(augmentedTasks);
        if (confirmDialog.importSettings || pendingSettings) {
          setAppSettings(isettings);
        }

        // 4. 一時データのクリア
        setPendingImportTasks(null);
        setPendingSettings(null);
      } else if (type === 'snapshot_restore' && snapshot) {
        setTasks(structuredClone(snapshot.tasks));
        setIsSnapshotDialogOpen(false);
      } else if (type === 'snapshot_delete' && snapshot) {
        handleDeleteSnapshot(snapshot.id);
      }
    } catch (err: any) {
      console.error('Confirm Action Error:', err);
      failed = true;
      isImportingRef.current = false;
      // エラーダイアログで置き換える（ここで close すると直後に閉じてしまうため）
      handleImportError(`処理中にエラーが発生しました: ${err.message}`);
    } finally {
      if (!failed) closeConfirmWithReset();
    }
  };


  // Derived Data for Chart
  const { start: timelineStart, end: timelineEnd } = useMemo(() => getTimelineRange(tasks, viewMode), [tasks, viewMode]);

  // Sync Scroll
  // Sync Scroll
  const activeScrollRef = useRef<HTMLElement | null>(null);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>, targetRef: React.RefObject<HTMLDivElement>) => {
    const source = e.currentTarget;
    const target = targetRef.current;
    if (!target) return;

    // Block sync if another element is already the active scroller
    if (activeScrollRef.current && activeScrollRef.current !== source) {
      return;
    }

    // Set active scroller
    activeScrollRef.current = source;

    // Reset active scroller after scroll stops
    const timerId = (source as any).__scrollTimer;
    if (timerId) clearTimeout(timerId);
    (source as any).__scrollTimer = setTimeout(() => {
      activeScrollRef.current = null;
    }, 50);

    // Sync position
    if (Math.abs(target.scrollTop - source.scrollTop) > 1) {
      target.scrollTop = source.scrollTop;
    }
  }, []);

  // Confirm Dialog Content
  const getDialogContent = () => {
    switch (confirmDialog.type) {
      case 'error': return { title: 'インポートエラー', message: confirmDialog.errorMessage || 'エラー', confirmLabel: '閉じる', confirmVariant: 'danger' as const, showCancel: false };
      case 'import': {
        const importAppName = confirmDialog.importSettings?.appName || pendingSettings?.appName;
        let msg = importAppName
          ? `「${importAppName}」のデータをインポートしますか？\n現在のデータは上書きされ、設定（祝日・イベント日など）も更新されます。`
          : 'タスクデータをインポートしますか？\n現在のデータは上書きされます。';

        // Add warning for unsupported browsers (Firefox)
        if (!isFileSystemAccessSupported()) {
          msg += '\n\n【ご注意】\nお使いのブラウザは直接のファイル上書き保存に対応していません。保存ボタンを押した際は「ダウンロード」され、オートセーブ/オートリロード機能は無効になります。';
        }

        return { title: 'タスクのインポート', message: msg, confirmLabel: 'インポート', confirmVariant: 'primary' as const, showCancel: true };
      }
      case 'snapshot_restore': return { title: 'データの復元', message: `「${confirmDialog.snapshot?.name}」を復元しますか？`, confirmLabel: '復元', confirmVariant: 'primary' as const, showCancel: true };
      case 'snapshot_delete': return { title: 'データの削除', message: `「${confirmDialog.snapshot?.name}」を削除しますか？`, confirmLabel: '削除', confirmVariant: 'danger' as const, showCancel: true };
      case 'all': return { title: '全削除（初期化）', message: '全てのタスクを削除し、アプリケーション設定（プロジェクト名、カラー設定、休日・イベント設定など）を全て初期状態に戻しますか？\nタスクは直後に元に戻す（Ctrl+Z）で戻せますが、設定とファイルの接続は元に戻せません。', confirmLabel: '削除', confirmVariant: 'danger' as const, showCancel: true };
      default: return { title: '削除', message: 'このタスクを削除しますか？', confirmLabel: '削除', confirmVariant: 'danger' as const, showCancel: true };
    }
  };
  const dialogContent = getDialogContent();

  // Calculate Total Workdays
  const totalWorkdays = useMemo(() => {
    return tasks.reduce((acc, task) => {
      if (task.workdays !== undefined && task.workdays !== null) {
        return acc + task.workdays;
      }
      return acc + calculateWorkdays(
        parseDate(task.startDate),
        parseDate(task.endDate),
        settings,
        task.startTime || 'AM',
        task.endTime || 'PM'
      );
    }, 0);
  }, [tasks, settings]);

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-800">
      <input type="file" accept=".json" ref={fileInputRef} onChange={(e) => handleFileChange(e, handleImportSuccess, handleImportError)} style={{ display: 'none' }} />

      <Toolbar
        appName={settings.appName || 'GanttMalti'}
        tasks={tasks}
        totalWorkdays={totalWorkdays}
        viewMode={viewMode}
        groupBy={groupBy}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onChangeGroupBy={setGroupBy}
        onChangeViewMode={setViewMode}
        onOpenSnapshot={() => setIsSnapshotDialogOpen(true)}
        onExportPDF={handleExportPDF}
        onExportJSON={handleExportJSON}
        onImportClick={handleFileSystemImport}
        onDeleteAll={() => openConfirm('all')}
        onNewTask={() => { setEditingTask(null); setIsFormOpen(true); }}
        fileName={fileName}
        onSaveFile={handleFileSystemSave}
        onReloadFile={handleFileSystemReload}
        onDisconnectFile={disconnectFile}
        isPermissionRequired={isPermissionRequired}
        onPermissionRequest={requestPermission}
        toast={toast}
      />

      <main className="flex-1 overflow-hidden flex flex-col p-4 sm:p-6">
        {tasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50">
            <div className="bg-white p-4 rounded-full shadow-sm mb-4"><CheckCircle2 className="w-12 h-12 text-blue-500" /></div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">タスクがありません</h3>
            <p className="text-gray-500 max-w-sm text-center mb-6">新しいタスクを作成するか、データをインポートしてください。</p>
            <div className="flex gap-3">
              <Button onClick={() => { setEditingTask(null); setIsFormOpen(true); }} icon={<Plus size={18} />}>最初のタスクを作成</Button>
              <Button variant="secondary" onClick={handleFileSystemImport} icon={<Download size={18} />}>データをインポート</Button>
            </div>
          </div>
        ) : (
          <div ref={exportContainerRef} className="flex-1 flex bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Sidebar */}
            <div className="flex-shrink-0 flex flex-col border-r border-gray-200 bg-white z-20" style={{ width: sidebarWidth }}>
              <div ref={taskListRef} onScroll={(e) => handleScroll(e, ganttChartRef)} className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
                <div className="h-10 bg-gray-50 border-b border-gray-200 flex items-center px-2 font-semibold text-xs text-gray-500 uppercase tracking-wider sticky top-0 z-30">
                  <span className="w-8"></span><span className="flex-1">タスク名</span><span className="w-12 text-right">稼働日</span><span className="w-20 text-right">担当者</span><span className="w-14"></span>
                </div>
                {displayItems.map((item, index) => (
                  <SidebarRow
                    key={item.id}
                    item={item}
                    index={index}
                    settings={settings}
                    groupBy={groupBy}
                    isDraggedItem={draggingTaskIds ? draggingTaskIds.has(item.id) : draggedTaskIndex === index}
                    isSelected={selectedTaskIds.has(item.id)}
                    onToggleGroup={toggleGroup}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onToggleSelection={toggleTaskSelection}
                    onEditTask={(task) => { setEditingTask(task); setIsFormOpen(true); }}
                    onDuplicateTask={handleDuplicateTask}
                    onDeleteRequest={(id) => openConfirm('single', { taskId: id })}
                  />
                ))}
                <div className="h-6 flex-shrink-0" aria-hidden="true" />
              </div>
            </div>
            {/* Resizer */}
            <div className={`w-1 cursor-col-resize hover:bg-blue-400 bg-gray-200 z-30 transition-colors flex-shrink-0 ${isResizingSidebar ? 'bg-blue-500' : ''}`} onMouseDown={handleResizeStart} />
            {/* Gantt Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-white" onClick={clearSelection}>
              <GanttChart
                ref={ganttChartRef}
                onScroll={(e) => handleScroll(e, taskListRef)}
                items={displayItems}
                timelineStart={timelineStart}
                timelineEnd={timelineEnd}
                viewMode={viewMode}
                settings={settings}
                onTaskUpdate={handleUpdateTask}
                onTasksUpdate={handleTasksUpdate}
                onEditTask={(t) => { setEditingTask(t); setIsFormOpen(true); }}
                onToggleGroup={toggleGroup}
                selectedTaskIds={selectedTaskIds}
                onToggleSelection={toggleTaskSelection}
                onSelectTask={selectTask}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 px-6 py-3 text-xs text-gray-500 flex justify-between">
        <p>GanttMalti v1.0.0</p>
        <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span> 進行中 <span className="w-2 h-2 rounded-full bg-gray-500 inline-block ml-2"></span> 完了</p>
      </footer>

      {isFormOpen && <TaskForm initialData={editingTask} onSave={handleSaveTask} onClose={() => { setIsFormOpen(false); setEditingTask(null); }} settings={settings} />}
      <SnapshotDialog isOpen={isSnapshotDialogOpen} onClose={() => setIsSnapshotDialogOpen(false)} snapshots={snapshots} onCreateSnapshot={handleCreateSnapshot} onRestoreSnapshot={(s) => openConfirm('snapshot_restore', { snapshot: s })} onDeleteSnapshot={(id) => { const s = snapshots.find(x => x.id === id); if (s) openConfirm('snapshot_delete', { snapshot: s }); }} />

      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
        onExportJSON={handleExportJSON}
        onImportClick={handleFileSystemImport}
        onDeleteAll={() => openConfirm('all')}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={dialogContent.title}
        message={dialogContent.message}
        confirmLabel={dialogContent.confirmLabel}
        confirmVariant={dialogContent.confirmVariant}
        showCancel={dialogContent.showCancel}
        onConfirm={executeConfirmAction}
        onCancel={closeConfirmWithReset}
      />

      <ProgressDialog isOpen={isExportingPDF} message="PDF を生成しています…" />
    </div>
  );
};

export default App;