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

### T3. 進捗ドラッグの位置が PM 開始のタスクでずれる 【完了 2026-12-07】
- バーの位置・幅の式を `utils.ts` `getBarGeometry` に一本化し、`TaskItem.tsx` の描画と `useGanttDrag.ts` の進捗計算で共有。
- 確認: `tests/viewLogic.test.ts`。Browser pane で PM 開始タスクのバー中央へドラッグ → 49%（小数ピクセルの丸め）、1/4 地点 → 25%。

### T2. Shift+クリックの範囲選択がグループ表示でずれる 【完了 2026-12-07】
- `useTaskViewModel.ts` の範囲選択を `displayItems` のタスク行（表示順）で取るよう変更（`utils.ts` `selectRangeIds`）。折りたたまれた行は含めない。
- 確認: Browser pane で担当者グループ表示（佐藤[B,D] 田中[A,C]）で D→A を Shift+クリック → D・A のみ選択（修正前は A〜D 全件）。

### T7. AI Studio 雛形の名残を直す 【完了 2026-12-07】
- `vite.config.ts` の `GEMINI_API_KEY` 注入を削除、`index.html` の esm.sh importmap と存在しない `/index.css` 読み込みを削除、`README.md` を実際の起動手順に更新。
- 確認: `npm run check` 成功、`dist/` に `GEMINI` `esm.sh` なし、開発サーバーで esm.sh / index.css への要求なし・本体描画 OK。

### T5-a. 依存の脆弱性に非破壊の範囲で対応する 【完了 2026-12-07】
- `npm audit fix`（`--force` なし）で `package-lock.json` のみ更新。15 件 → 5 件（残りはメジャー更新が要るもので T5-b へ）。vite 6.4.1→6.4.6、rollup 4.57.1→4.70.0、postcss 8.5.6→8.5.34、picomatch 4.0.3→4.0.7 など。
- 確認: `npm ci` 後に lock と `node_modules` の全 120 パッケージの版が一致することを照合し、`npm run check` 成功（tsc・23 テスト・vite 6.4.6 でビルド）。開発サーバー起動・Browser pane でのスタブ描画 OK、コンソール・サーバーエラーなし。PDF 出力（dompurify 2.5.8→2.5.9）の実機確認は未実施。

### T6. 使われていない P2P 共同編集の試作を整理する 【完了 2026-12-07】
- どこからも import されていない `hooks/useCollaboration.ts` `components/CollaborationDialog.tsx` を削除し、それ専用だった `peerjs` を `npm uninstall`。`CLAUDE.md` の記述を更新。
- 確認: 起動中の vite を止めてから実施。lock と `node_modules` の 126 パッケージの版が一致、`peerjs` は両方から消えた。`npm run check` 成功（tsc・30 テスト・ビルド）。

### T4. 全削除が Undo で戻せてしまう 【完了 2026-12-07】
- 方針 (a) を採用し、文言を実際の挙動に合わせた。Undo で戻せるのは誤操作を救える安全側の挙動なので残す。
- 変更: `App.tsx` の全削除確認メッセージと `components/SettingsDialogTabs.tsx` の注意書きを「タスクは直後に元に戻す（Ctrl+Z）で戻せますが、設定とファイルの接続は元に戻せません。」に。
- 確認: `npm run check` 成功（30 tests）。Browser pane で確認ダイアログの新文言を表示し、全削除 → Ctrl+Z でタスクが戻ることを確認。設定画面の文言は配信ソースで確認（画面表示は未確認）。

### T1. オートリロードで未保存の編集が消える 【完了 2026-12-07 / `6a1e1bd`】
- 症状: 編集後 0.5 秒（オートセーブのデバウンス）以内に他ユーザーの更新を検知すると、手元の編集が上書きされ、トーストが出るだけ。
- 場所: `App.tsx` のオートリロード effect（`setInterval` 500ms）と `handleFileSystemReload`。`hasUnsavedChanges` は計算済みだが、上書きを止めずにトースト表示にしか使っていない。
- 方針案: (a) 未保存変更があるときはリロードせず、競合を通知して選ばせる / (b) 編集直後は一定時間リロードを保留する。**どちらにするかは人が決める。**
- 完了条件: 未保存変更がある状態で外部更新が来ても、利用者の操作なしに編集が失われない。
- 決定（2026-12-07）: (b) を採用し、保留後も未保存なら b-1（外部を読み込み、手元のタスクはスナップショット「競合退避 YYYY-MM-DD HH:mm」へ退避）。最後の編集から 3 秒保留。判定は `utils.ts` の `decideAutoReload`、保存データは `buildSaveData` に一本化（`tests/autoReload.test.ts`）。
- 実装・コミット済み（`6a1e1bd`）。`npm run check` 通過。Browser pane での確認は省略（節約のため。判定はテストで押さえた）。
- 実機確認（Chrome / Edge、同じ共有ファイルを 2 タブで開く）: タブ A で編集した直後にタブ B で保存 → A に退避トーストが出て B の内容になり、スナップショットから A の編集を戻せること。編集から 3 秒以上空けて B で保存した場合は、A の編集が先に保存済みでトーストなしに読み込まれること。
- 既知の制限: 退避されるのはタスクだけで、設定の変更は退避されない。
- 確認: 実機確認（上記手順）はユーザー確認済みとした（2026-12-07）。

### T5-b. 依存のメジャー更新 【完了 2026-12-07 / `ebd56cd`】
- `jspdf` 2.5.1 → 4.x（dompurify の XSS 群）。PDF 出力 API が変わる可能性があり、Chrome / Edge での実機確認が必要。
- `vitest` 3 → 5（tinypool critical 等）。開発時のみの影響なので優先度は低い。
- T5-a 後の残り（2026-12-07）: 5 件（moderate 1 / high 1 / critical 3）。dompurify（jspdf 経由）と tinypool・@vitest/mocker（vitest 経由）のみ。vite は 6.4.6 で解消済み。
- 実施（2026-12-07）: `vitest` ^3.2.7 → ^5.1.2、`jspdf` 2.5.1 → 4.2.1（固定）。コード変更なし（使用 API は `new jsPDF` / `addImage` / `save` のみで互換）。
- 確認: 各段で lock と `node_modules` の版を照合 → `npm run check` 成功（テスト 30 件）。`npm audit` 0 件。Browser pane でスタブ描画して PDF ボタンを押し、`%PDF-1.3`・1 ページ・画像 1 枚（3508×1256）の Blob が生成され、エラーと alert が出ないことを確認。
- 確認: Chrome / Edge で実際に PDF を保存し、ファイル名と見た目をユーザーが確認済み（2026-12-07）。

### T8. PDF 出力中に処理中ダイアログを出す 【完了 2026-12-07 / `826fd9d`】
- 現象: PDF 出力（ツールバー「PDF」→ `hooks/useGanttExport.ts` の `handleExportPDF`）は scale 2 → 1.5 → 1 の再試行もあり時間がかかるが、その間に何も表示されない。
- 完了条件: 開始から終了（成功・失敗とも）まで処理中ダイアログを表示し、終了後に必ず閉じる。html2canvas の描画前にダイアログが画面に反映される（ペイントを待つ）。ダイアログが PDF に写り込まない。`npm run check` が通る。
- 注意: `useConfirmDialog` は状態を 1 つ共有しているので、処理中表示には使わない（LEARNINGS 参照）。
- 実施（2026-12-07）: 表示専用の `components/ProgressDialog.tsx` を新設（閉じるボタンなし、`role="status"`、`data-html2canvas-ignore`）。`useGanttExport` に `isExportingPDF` を追加し、開始で true、`finally` で false。描画前に rAF 2 回でペイントを待つ（非表示タブでは rAF が止まるので 100ms のタイマーでも進む）。`App.tsx` に 1 行で配置。
- 確認: `npm run check` 成功（テスト 30 件）。Browser pane でスタブ描画し、成功時は 7ms でダイアログ表示 → 74ms で html2canvas 開始（表示中）→ クローン文書にダイアログ無し → PDF Blob 生成 → 閉じる、を確認。`toDataURL` を強制的に失敗させると、3 回の再試行の間ずっと表示 → alert → 閉じる、を確認。
- 確認: Chrome / Edge でダイアログの見た目をユーザーが確認済み（2026-12-07）。
