# GanttMalti — Claude Code 作業ガイド

ブラウザだけで動くガントチャートアプリ。React 19 + TypeScript + Vite。データは File System Access API でローカルの JSON ファイルへ直接保存し、複数人で同じファイルを共有して編集する。

## このプロジェクトについて

Google AI Studio の雛形から始まったプロジェクト。**README.md（Gemini API キーの説明）、`vite.config.ts` の `GEMINI_API_KEY` 注入、`index.html` の importmap は雛形の名残で、現行の構成ではない。** 依存は `package.json`、起動手順は本ファイルを正とする。
`hooks/useCollaboration.ts` と `components/CollaborationDialog.tsx`（peerjs による P2P 共同編集）はどこからも使われていない試作。現行の共同編集は「共有ファイル + オートセーブ/オートリロード」で行う。

## バージョン管理
- Git。既定ブランチは `main`。
- 無視対象: `node_modules/` `dist/` `*.local`（`.env.local` を含む）`.claude/settings.local.json`。
- **`.gitattributes` の `* text=auto eol=lf` は変更しないこと。** 外すと Windows（`core.autocrlf=true`）で CRLF が混入し、全行が差分になる。

## 版管理の運用（AIエージェント向け手順）
- 手順は 変更 → `npm run check` → `git status` / `git diff --stat` で確認 → コミット。
- **ユーザーから明示的な指示があるまで、コミットも push もしないこと。** 作業が終わったら「コミットしてよいか」を日本語で確認する。
- コミットメッセージは日本語で、何を変えたかとなぜそうしたかを書く。`LEARNINGS.md` の追記は実装と別コミットにする。
- コミット前に、生成物（`dist/`、ログ）が混入していないことを確かめる。

## 開発環境の起動手順
- `npm install` → `npm run dev`（http://localhost:3000）。Browser pane では `.claude/launch.json` の `dev` を使う。
- **アプリは File System Access API（`showOpenFilePicker`）が無いブラウザでは本体を表示しない**（Chrome / Edge 専用）。Claude の Browser pane も非対応のため、本体を確かめるときは `window.showOpenFilePicker` をスタブしてから `/App.tsx` を別ルートに描画する（手順は `LEARNINGS.md`）。実ファイルを使う保存・リロードは Chrome / Edge での人の確認が必要。

## 実装方針
**既存のフック分割に沿って最小の変更で直す。** ロジックはフック（`hooks/`）と純粋関数（`utils.ts` `dateUtils.ts` `holidayUtils.ts`）、表示は `components/` に置く。例: ドラッグ処理は `hooks/useGanttDrag.ts`、描画は `components/gantt/TaskItem.tsx`。
日付文字列 `YYYY-MM-DD` は必ず `parseDate` で Date にする（`new Date(str)` は UTC 解釈になり日付がずれる）。

## 検証
- 完了判定: `npm run check`（型チェック → `vitest run` → ビルド）。テストは `tests/`。
- **完了報告には、実行したコマンドとその出力を根拠として添えること。** UI の挙動は Browser pane で操作して確かめ、確かめられなかった点は明記する。
- 不具合の作業は `docs/tasks.md` の順に 1 件ずつ進め、完了したものは `docs/tasks-archive.md` へ移す。

## ガードレール
### 変更してはいけないもの
- **検証基準**（`tests/` の期待値、`npm run check` の中身）。通らないときに緩めるのは修正ではない。変える必要があると判断したら、変えずに理由を報告して止まる。
- **保存形式と保存先のキー名。** 変えると利用者の既存データが読めなくなる。
  - localStorage: `ganttgroove-storage-v1`（タスク）、`ganttgroove-settings-v1`（設定）、`ganttmalti-snapshots-v1`（スナップショット）
  - IndexedDB: `gantt-file-system-db` / `file-handles` / `last-file-handle`
  - 共有 JSON ファイルの形 `{ appName, settings, tasks[], exportedAt }`（他の利用者も同じファイルを読み書きする）
- `.env.local` の中身（API キー）を読み出したり出力したりしない。

### 止まる条件
次のどれかに当てはまったら作業を中断して報告する。
- 同じ修正を 3 回試しても検証が通らない、または 2 回連続で結果が改善しない
- 変更が計画で挙げたファイルを超えそうになった
- 上の「変更してはいけないもの」に手を入れないと先に進めない

## トークンの消費を抑える
- **1タスク1セッション。** タスクを完了してコミットしたら、次は新しいセッションで始めるよう勧める。確認の往復が3回を超えたら、`docs/tasks.md` の引き継ぎを更新して切り替えを提案する。
- **大きなファイルは全文を読まない。** `package-lock.json` は読まない。50KB を超えるものは検索で場所を探し、範囲を指定して読む。
- **画像は確かめる点を決めてから撮る。** 数で言えるものは `javascript_tool` で値を読んで確かめる。

## AIエージェントへのルール (STRICT CONSTRAINTS)
1. **出力の完全日本語化**: 分析、提案、実装計画、タスクリスト、版管理のコミットメッセージ等、AIが行うすべての出力・報告は必ず日本語で行うこと。
2. **ステップバイステップの合意形成**: "Plan, Confirm, Execute"（計画し、確認し、実行する）のプロセスを遵守し、勝手に実装を進めないこと。
3. **ユーザーの承認待機**: 実装や修正を開始する前に「この方針で進めてよいか」を必ず日本語で問いかけ、ユーザーから明確な承認を得るまでコードの生成・書き換えを行わないこと。ただし、**変更内容を1文で説明できる小さな修正**（誤字、ログ追加、変数名の変更など）は確認を挟まずに実施してよい。
4. **LEARNINGS.md の参照と手入れ**: 各セッション開始時に、1. LEARNINGS.md を読みます(索引化しているなら索引だけを読み、表から作業に関係する `learnings/*.md` だけを読みます)。2. 読んだ内容を簡潔に要約し、処理済みだとわかるようにしてください。3. 作業の終わりに追記したら、その場で `wc -c LEARNINGS.md learnings/*.md` を確認し、索引化前は 40KB、索引化後は索引 8KB・1ファイル 10KB を超えていたら、索引化・分割・整理を提案すること。
5. **本ファイルの優先**: 本ファイルと過去の設計書・引き継ぎ文書が食い違った場合、常に本ファイルが正。文書側が古い旨を指摘したうえで本ファイルに従うこと。
