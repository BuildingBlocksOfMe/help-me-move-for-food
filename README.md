# 飯奢るから引っ越し手伝ってサイト

引っ越しを手伝ってくれる人と、ご飯を奢る代わりに手伝いを依頼する人をマッチングするサイトです。

## 技術スタック

- **フロントエンド**: React + TypeScript + Vite
- **バックエンド**: Express + TypeScript + Node.js
- **データベース**: MongoDB + Mongoose
- **認証**: JWT（JSON Web Token）
- **リアルタイム通信**: Socket.io
- **スタイリング**: Tailwind CSS

## セットアップ

### バックエンド

```bash
cd server
npm install
npm run dev
```

### フロントエンド

```bash
cd client
npm install
npm run dev
```

## 環境変数

### サーバー側（server/.env）

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/moving-help
JWT_SECRET=your-secret-key
NODE_ENV=development
```

### クライアント側（client/.env）

```
VITE_API_URL=http://localhost:5000
```

## 機能

- ユーザー認証（登録・ログイン）
- 引っ越し手伝い依頼の投稿
- 応募・マッチング機能
- リアルタイムチャット
- レビュー・評価機能
- 通知機能

## デプロイ

Hostingerでのデプロイ手順については、[DEPLOY.md](./DEPLOY.md)を参照してください。

## ドキュメント

- [セットアップガイド](./SETUP.md) - ローカル開発環境のセットアップ
- [デプロイガイド](./DEPLOY.md) - Hostingerへのデプロイ手順

