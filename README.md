# GanttMalti

ブラウザだけで動くガントチャートアプリです。データはローカルの JSON ファイルに直接保存します。同じファイルを複数人で開くと、オートセーブとオートリロードで内容を共有できます。

## 対応ブラウザ

Chrome / Edge（デスクトップ版）だけに対応しています。File System Access API（`showOpenFilePicker`）を使うため、Firefox や Safari では本体が表示されません。

## ローカルでの起動

前提: Node.js

```sh
npm install
npm run dev
```

http://localhost:3000 を Chrome か Edge で開きます。

## 開発

- `npm run check` — 型チェック、テスト（`tests/`）、ビルドを順に実行します。変更後はこれが通ることを確認してください。
- `npm run build` — `dist/` に本番用ファイルを出力します。

作業ルールは `CLAUDE.md` を参照してください。
