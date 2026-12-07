# Project Learnings

このファイルはセッションをまたいだ作業記憶です。各セッションの開始時に読み、作業の終わりに追記します。
1項目は 1〜3行。太字で主張を先頭に置き、根拠となった具体例と、次回の行動を続けます。

## Patterns That Work 効いたこと
<!-- 安く確実に目的を達した手順や調べ方。「次も同じ状況でそのまま使えるか」が基準 -->
- **Browser pane で本体を確かめるには API をスタブして別ルートに描画する。** pane は `showOpenFilePicker` 非対応で非対応画面しか出ない。`javascript_tool` で `window.showOpenFilePicker` を定義し、`/node_modules/.vite/deps/react.js?v=…` と `react-dom_client.js?v=…`（`?v=` は `performance.getEntriesByType('resource')` で調べる）と `/App.tsx` を import して、新しい div に `createRoot(...).render(App)` する。`createRoot` は `default` 側にあることがある。
- **ドラッグは `javascript_tool` から合成イベントで確かめられる。** ハンドルに `mousedown` を送り、100ms 待ってから `window` に `mousemove` / `mouseup` を送る（リスナーはドラッグ開始後の effect で `window` に付く）。テストデータは `ganttgroove-storage-v1` に Task 配列（タイトルは `name`）を入れて reload し、スタブ描画をやり直す。終わったらキーを消す。
- **描画とイベント計算で同じ幾何を使うときは純粋関数 1 つにまとめる。** T3 は描画だけが AM/PM の半日を考慮していたのが原因だった。`getBarGeometry` に一本化してテストで押さえた。
- **Undo 履歴の汚染は「無変更操作 → Ctrl+Z → 件数を数える」で検出できる。** 複製でタスクを増やし、バーのクリック等をしてから Ctrl+Z。直前の複製が戻れば無変更操作は履歴に積まれていない。

- **PDF 出力はダウンロードさせずに Blob で確かめられる。** スタブ描画のあと `URL.createObjectURL` を包んで Blob を捕まえ、PDF ボタンを click する。`blob.text()` で `%PDF`・`/Type /Page` の数・`/Subtype /Image` の数を数える。jsPDF 4 の `save` は `HTMLAnchorElement.prototype.click` を通らないので、ファイル名はこの方法では取れない。
- **PDF 出力中の表示とタイミングは MutationObserver で時系列に記録して確かめる。** html2canvas は描画のたびに `IFRAME` を body に足すので、その追加時点でダイアログが DOM にあるかを記録し、`n.contentDocument` でクローン側に写り込んでいないかも確かめられる。失敗の経路は `HTMLCanvasElement.prototype.toDataURL` を throw させて再現する（T8）。

- **ドラッグの「最後の位置が落ちる」不具合は、mousemove と mouseup を待ちなしで続けて送ると再現できる。** 2026-12-07 の見直しで `dragStateRef` を effect で同期しているせいの取りこぼし（T14）を検出した。待ちを入れた確認だけでは見逃す。

## Mistakes to Avoid 失敗と再発防止
<!-- 実際に踏んだ失敗と、次回の回避手順。重大なものは【重大】を先頭に付ける -->
- **Browser pane が非表示だと rAF が間引かれ、時間の計測値が当てにならない。** T8 で rAF 2 回の待ちに 3.4 秒かかった。`tabs_context` で pane が隠れていないかを先に確かめる。rAF でペイントを待つコードには、非表示タブ向けに setTimeout の保険を付ける。
- **`npm install` は package.json に無いパッケージを node_modules から消す。** 2026-12-07、vitest 追加時に `peerjs`（lock にだけあった）と React 型定義（どこにも宣言なし）が消え、それまで通っていた `tsc` が失敗した。依存を足した後は必ず `npm run check` を回す。
- **確認ダイアログの処理で、エラー表示後に `finally` で close すると、エラーダイアログが即座に閉じる。** `useConfirmDialog` は 1 つの状態を共有するので、エラー時は close しない。
- **【重大】開発サーバー起動中に npm で依存を変えると、lock だけ更新され `node_modules` は古いまま残り、`npm run check` が古い依存で通ってしまう。** 2026-12-07 T5-a、別所で起動したままの vite（esbuild.exe）がファイルを掴んでいた。続く `npm ci` は EPERM で失敗し `node_modules` が半壊した。依存を触る前に `Get-CimInstance Win32_Process` で `ganttmulti` を含むプロセスを確かめて止め、変更後は lock と `node_modules/*/package.json` の版を照合してから check する。T5-b では別所の vite を Claude が止めようとして権限判定で拒否された。見つけたらユーザーに止めてもらう。

- **`elementFromPoint` は `pointer-events: none` の要素を素通りするので、「隠れているか」の判定には使えない。** T9 で、ドラッグ中のラベルが「隠れている」と誤って判定した。重なりはスクリーンショットで確かめる。
- **チャート行の中に置いた浮き表示は、sticky なヘッダー（z-20）やほかのバーの下に潜る。** バーの z-index が重なりの単位を作るため、子に z-50 を付けても前に出ない。T9 では、ツールチップと同じく `createPortal` で body 直下に `fixed` で描いた。

## Domain Knowledge 業務・仕事の事実
<!-- 調べて確定した仕様・振る舞い・制約。次回は調べ直さず前提にできるもの -->
- **未設定の時刻は `startTime = 'AM'`, `endTime = 'PM'` とみなす。** 保存データでは `undefined` のことがあるので、比較は既定値で正規化してから行う（`hooks/useGanttDrag.ts` の変更判定）。
- **オートリロードは 0.5 秒ごとに `lastModified` を比べ、変化があれば手元の未保存変更を上書きする。** オートセーブは 0.5 秒デバウンス。自分の保存直後の `lastModified` は `saveFile` 内で更新される。
- **外部更新とローカル編集が重なると、オートセーブは `lastModified` の不一致で必ず `FILE_CONFLICT` になる。** リロードを遅らせるだけでは編集は救えないので、T1 では保留後に手元をスナップショットへ退避してから読み込む。未保存判定は `buildSaveData` の JSON 比較で、リロード・初期化側も同じ関数で作らないと誤検知する。
- **`settings` オブジェクトはオートリロードや担当者色の自動割り当てで頻繁に差し替わる。** `settings` を依存にした初期化 effect はフォーム入力を消す。

## Open Questions 要調整
<!-- 未解決・保留・意図的にやらなかったこと。解決したら【解決済み】を付けて結論を残す -->
- 【解決済み】**依存の脆弱性は T5-b で 0 件。** jspdf 4.2.1 と vitest 5.1.2 へ更新し、コード変更は不要だった。
- **`parseDate` の UTC ずれ修正は JST 環境では再現・検証できていない。** Windows の node は `TZ` 環境変数を無視した。

## Consolidated Principles 統合した原則
<!-- 個別事例から抽出した、広く通用する判断基準 -->
- **規約ファイル より 過去の設計・引き継ぎ文書は弱い。** 食い違ったら規約に従い、文書側が古い旨を指摘する。
- **口頭・体感の「動いた」で完了にしない。** 機械的に判定できる根拠が揃って初めて完了。
- **「確認した」と言う前に、その確認方法が本当にその欠陥を検出できるかを自問する。**
- **回帰を出したら、原因究明より先に戻す。** 壊れた変更の上に修正を積み増さない。
- **ユーザーの観察と自分の静的解析が食い違ったら、観察が正しい。**
