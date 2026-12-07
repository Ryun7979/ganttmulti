# 不具合・改善タスク表

上から順に 1 セッション 1 タスクで進める。各タスクは「計画 → 承認 → 実装 → `npm run check` → 必要なら Browser pane / Chrome で確認 → LEARNINGS 追記 → 承認を得てコミット」の順。
完了したタスクは `docs/tasks-archive.md` へ移し、このファイルには作業中と未着手だけを残す。

状態: 未着手 / 作業中 / 要実機確認 / 完了

---

## マイルストーン M1: 既知の不具合を直す

### T0. 修正済み 8 件をコミットする 【要実機確認】
2026-12-07 のセッションで修正済み・未コミット（`git diff` に残っている）。Browser pane で #4・#5 は確認済み。
- [ ] Chrome / Edge で実ファイルを使って確認する（#1〜#3 は pane では再現できない）
  - #1 確認ダイアログ処理中のエラーが表示される（`App.tsx` `executeConfirmAction`）
  - #2 タスク編集中に別ウィンドウから同じファイルを保存しても、フォームの入力が消えない（`TaskForm.tsx`）
  - #3 設定ダイアログを開いたまま同上で、編集内容が消えない（`SettingsDialog.tsx`）
  - #4 入力欄の Ctrl+Z はテキストだけを戻す（`useKeyboardShortcuts.ts`）
  - #5 バーをクリックしただけでは Undo 履歴が増えない（`useGanttDrag.ts`）
  - #6 サイドバー行を元の位置にドロップしても Undo 履歴が増えない（`useTaskViewModel.ts`）
  - #7 非対応ブラウザ画面の分離（`App.tsx`）
  - #8 `parseDate` を UTC 解釈から切り離す（`dateUtils.ts` `utils.ts` `holidayUtils.ts`）
- [ ] 環境整備（CLAUDE.md 等）とは別コミットにする

### T1. オートリロードで未保存の編集が消える 【未着手・要方針相談】
- 症状: 編集後 0.5 秒（オートセーブのデバウンス）以内に他ユーザーの更新を検知すると、手元の編集が上書きされ、トーストが出るだけ。
- 場所: `App.tsx` のオートリロード effect（`setInterval` 500ms）と `handleFileSystemReload`。
- 方針案: (a) 未保存変更があるときはリロードせず、競合を通知して選ばせる / (b) 編集直後は一定時間リロードを保留する。**どちらにするかは人が決める。**
- 完了条件: 未保存変更がある状態で外部更新が来ても、利用者の操作なしに編集が失われない。

### T2. Shift+クリックの範囲選択がグループ表示でずれる 【未着手】
- 症状: 担当者でグループ化しているとき、範囲選択が表示順ではなく内部の配列順で行われる。
- 場所: `hooks/useTaskViewModel.ts` `toggleTaskSelection`（`tasks` の index を使っている）。
- 方針案: `displayItems` から task だけを抜き出した並びで範囲を取る。
- 完了条件: グループ表示で Shift+クリックした 2 行の間の表示行だけが選ばれる（Browser pane で確認）。

### T3. 進捗ドラッグの位置が PM 開始のタスクでずれる 【未着手】
- 症状: 開始が PM のタスクで進捗ハンドルをドラッグすると、半日分ずれた位置で計算される。
- 場所: `hooks/useGanttDrag.ts` `handleMouseMove` の `change-progress`（`taskLeftPx` と `taskWidthPx` が AM/PM を考慮していない）。
- 完了条件: `TaskItem.tsx` の描画位置と同じ式で計算され、マウス位置と進捗率が一致する。

### T4. 全削除が Undo で戻せてしまう 【未着手・要方針相談】
- 症状: 「この操作は取り消せません」と表示するが、Ctrl+Z でタスクが戻る（設定とファイル接続は戻らない）。
- 方針案: (a) 文言を直す / (b) 全削除時に Undo 履歴を `reset` する。

---

## マイルストーン M2: 雛形の名残と依存を整理する

### T5. 依存の脆弱性に対応する 【未着手・要方針相談】
- `npm audit`（2026-12-07）: 15 件（low 1 / moderate 3 / high 8 / critical 3）。
- メジャー更新が必要: `jspdf` 2.5.1 → 4.x（dompurify の XSS 群）、`vitest` 3 → 5（tinypool critical 等。開発時のみ）。`vite` 6 系も対象。
- 方針案: まず `npm audit fix`（非破壊）だけ適用して `npm run check` → jspdf のメジャー更新は PDF 出力を実機確認できるときに別タスクで。

### T6. 使われていない共同編集の試作を整理する 【未着手・要方針相談】
- `hooks/useCollaboration.ts` `components/CollaborationDialog.tsx` はどこからも使われていない。これのために `peerjs` 依存を残している。
- 方針案: 削除する（`peerjs` も外す）か、今後使う予定があるなら残す。

### T7. AI Studio 雛形の名残を直す 【未着手】
- `README.md` が Gemini API キーの説明のまま → 実際の起動手順・対応ブラウザに書き換える。
- `vite.config.ts` が未使用の `GEMINI_API_KEY` をビルドに注入する定義を持つ → 削除する。現在はコードから参照されていないので `dist/` には入っていない（2026-12-07 確認）が、誰かが `process.env.API_KEY` を書いた時点でキーが公開バンドルに入る。
- `index.html` の esm.sh importmap と存在しない `/index.css` の読み込み → Vite ビルドでは不要か確認して削除。
- 完了条件: `npm run check` が通り、`dist/` に `GEMINI` の文字列が含まれない。

---

## 進捗ログ
- 2026-12-07: 開発環境を整備（CLAUDE.md / LEARNINGS.md / .gitattributes / `npm run check` / vitest）。タスク表を作成。
