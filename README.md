# Hono TODO (htmx + Tailwind)

Hono を使ったシンプルな TODO アプリです。画面の更新には htmx を採用し、Tailwind CSS の CDN でスタイリングしています。Node.js でも Deno でも起動できます。

## 必要な環境
- Node.js 20 以上
- Deno 1.39 以上（標準の `Deno.serve` が使えるバージョン）

## セットアップ
```bash
npm install
```

## 実行方法
- 開発サーバー（Node）: `npm run dev`
- 本番ビルド & 実行（Node）: `npm run build && npm run start`
- Deno で起動: `npm run deno`  
  ポートを変える場合は `PORT=8787 npm run deno` のように環境変数を指定してください。

## 使い方
- フォームにタイトルを入力して追加すると、htmx が部分描画でリスト先頭に挿入します。
- 丸いボタンを押すと完了/未完了がトグルされ、項目が部分更新されます。
- 削除ボタンでその行だけ消えます（サーバー側はメモリ上で管理）。

## エンドポイント
- `GET /` … 画面表示（htmx/Tailwind を読み込む）
- `POST /todo` … TODO 追加（部分 HTML を返却）
- `POST /todo/:id/toggle` … 完了/未完了の切り替え（部分 HTML を返却）
- `DELETE /todo/:id` … 削除（空レスポンスで対象要素を消す）
- `GET /todos.json` … 現在の TODO を JSON で取得

## ディレクトリ構成
- `src/app.tsx` … Hono アプリ本体、htmx/Tailwind/JSX レンダラー
- `src/index.ts` … Node 用エントリ（@hono/node-server）
- `src/deno.ts` … Deno 用エントリ（Deno.serve）
- `deno.json` … Deno 向け JSX 設定
- `tsconfig.json` … TypeScript 設定（JSX は `hono/jsx` を利用）

## メモ
- データはインメモリなのでプロセス再起動で消えます。永続化したい場合はストレージ連携を追加してください。
- htmx 経由で部分更新しているため、JS を書かずにインタラクティブな UI を実現しています。
