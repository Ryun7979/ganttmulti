# 完了タスクのアーカイブ

`docs/tasks.md` で完了したタスクをマイルストーンごとにここへ移す。通常のセッションでは読まない。

## マイルストーン M1: 既知の不具合を直す

### T0. 修正済み 8 件をコミットする 【完了 2026-12-07 / `6dc9c5b`】
- #1 確認ダイアログ処理中のエラーが表示されない（`App.tsx` `executeConfirmAction`）
- #2 タスク編集フォームの入力がオートリロードで消える（`TaskForm.tsx`）
- #3 設定ダイアログの入力が同上で消える（`SettingsDialog.tsx`）
- #4 入力欄の Ctrl+Z がタスク操作を取り消す（`useKeyboardShortcuts.ts`）
- #5 バーのクリックだけで Undo 履歴が増える（`useGanttDrag.ts`）
- #6 サイドバー行を元の位置にドロップしても Undo 履歴が増える（`useTaskViewModel.ts`）
- #7 非対応ブラウザ判定後のフック呼び出し（`App.tsx`）
- #8 `parseDate` の UTC 解釈による日付ずれ（`dateUtils.ts` `utils.ts` `holidayUtils.ts`）
- 確認: `npm run check` 成功。#4・#5 は Browser pane で確認。Chrome / Edge での実機確認はユーザー判断で全項目 OK とした（#1 は通常操作で到達しにくく、#8 は JST 以外での再現未実施）。
