# Hostingerデプロイガイド

## Hostingerでのデプロイ手順

### 1. 前提条件

- HostingerのVPSまたはNode.jsホスティングプラン
- SSHアクセス権限
- MongoDB（HostingerのMongoDBサービスまたはMongoDB Atlas）

### 2. サーバー側の準備

#### 2.1 プロジェクトのアップロード

**方法A: Gitを使用（推奨）**

```bash
# HostingerのサーバーにSSH接続
ssh username@your-server-ip

# プロジェクトディレクトリに移動
cd ~/domains/yourdomain.com/public_html

# Gitリポジトリをクローン
git clone https://github.com/BuildingBlocksOfMe/help-me-move-for-food.git .

# serverディレクトリに移動
cd server
```

**方法B: FTP/SFTPを使用**

1. FileZillaなどのFTPクライアントでHostingerに接続
2. `public_html`フォルダにプロジェクト全体をアップロード

#### 2.2 依存関係のインストール

```bash
cd server
npm install --production
```

#### 2.3 環境変数の設定

```bash
# .envファイルを作成
nano .env
```

以下の内容を設定：

```env
PORT=5000
MONGODB_URI=mongodb://your-mongodb-connection-string
JWT_SECRET=your-production-secret-key-change-this
NODE_ENV=production
CLIENT_URL=https://yourdomain.com
```

**重要**: `JWT_SECRET`は強力なランダム文字列に変更してください。

#### 2.4 TypeScriptのビルド

```bash
npm run build
```

### 3. MongoDBの設定

#### オプションA: MongoDB Atlas（推奨）

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)で無料アカウントを作成
2. クラスターを作成
3. データベースユーザーを作成
4. ネットワークアクセスでHostingerのIPアドレスを許可
5. 接続文字列を取得して`.env`の`MONGODB_URI`に設定

#### オプションB: HostingerのMongoDBサービス

HostingerがMongoDBサービスを提供している場合、その接続情報を使用してください。

### 4. PM2を使用したプロセス管理

#### 4.1 PM2のインストール

```bash
npm install -g pm2
```

#### 4.2 アプリケーションの起動

```bash
cd server
pm2 start dist/index.js --name "moving-help-api"
```

#### 4.3 PM2の設定を保存

```bash
pm2 save
pm2 startup
```

これにより、サーバー再起動時に自動的にアプリケーションが起動します。

### 5. クライアント側の準備

#### 5.1 ビルド

```bash
cd client
npm install
npm run build
```

#### 5.2 ビルドファイルの配置

`client/dist`フォルダの内容を`public_html`または指定されたWebルートに配置します。

#### 5.3 環境変数の設定

`client/.env.production`を作成：

```env
VITE_API_URL=https://api.yourdomain.com
```

または、APIサーバーと同じドメインを使用する場合：

```env
VITE_API_URL=https://yourdomain.com/api
```

### 6. Nginxリバースプロキシの設定（VPSの場合）

VPSを使用している場合、Nginxを設定してリバースプロキシとして機能させます：

```nginx
# /etc/nginx/sites-available/yourdomain.com
server {
    listen 80;
    server_name yourdomain.com;

    # クライアント（静的ファイル）
    location / {
        root /home/username/domains/yourdomain.com/public_html/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # API（リバースプロキシ）
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Socket.io
    location /socket.io {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

設定を有効化：

```bash
sudo ln -s /etc/nginx/sites-available/yourdomain.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 7. SSL証明書の設定（Let's Encrypt）

```bash
sudo certbot --nginx -d yourdomain.com
```

### 8. ファイアウォール設定

```bash
# ポート5000を開く（必要に応じて）
sudo ufw allow 5000/tcp
```

### 9. デプロイ後の確認

1. **APIの動作確認**
   ```bash
   curl https://yourdomain.com/api/health
   ```

2. **フロントエンドの確認**
   ブラウザで `https://yourdomain.com` にアクセス

3. **ログの確認**
   ```bash
   pm2 logs moving-help-api
   ```

### 10. 更新手順

```bash
# サーバーにSSH接続
ssh username@your-server-ip

# プロジェクトディレクトリに移動
cd ~/domains/yourdomain.com/public_html

# 最新のコードを取得
git pull origin main

# サーバー側の更新
cd server
npm install --production
npm run build
pm2 restart moving-help-api

# クライアント側の更新
cd ../client
npm install
npm run build
# distフォルダの内容をWebルートにコピー
```

## トラブルシューティング

### PM2プロセスが起動しない

```bash
pm2 logs moving-help-api
# エラーログを確認
```

### MongoDB接続エラー

- MongoDB Atlasのネットワークアクセス設定を確認
- `.env`の`MONGODB_URI`が正しいか確認
- ファイアウォールがポート27017をブロックしていないか確認

### ポートが使用中

```bash
# ポート5000を使用しているプロセスを確認
lsof -i :5000
# または
netstat -tulpn | grep 5000
```

### Nginxエラー

```bash
# Nginxのエラーログを確認
sudo tail -f /var/log/nginx/error.log
```

## HostingerのNode.jsホスティングプランを使用する場合

HostingerのNode.jsホスティングプランを使用している場合、以下の手順が異なる可能性があります：

1. **Node.jsアプリケーションの設定**
   - HostingerのコントロールパネルでNode.jsアプリケーションを作成
   - エントリーポイントを`server/dist/index.js`に設定
   - ポート番号をHostingerが提供するポートに設定

2. **環境変数の設定**
   - Hostingerのコントロールパネルで環境変数を設定

3. **静的ファイルの配置**
   - `client/dist`の内容を`public_html`に配置

詳細はHostingerのドキュメントを参照してください。

