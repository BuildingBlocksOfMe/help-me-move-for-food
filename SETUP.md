# セットアップガイド

## 1. 環境変数の設定

### サーバー側（server/.env）

1. `server`フォルダに`.env`ファイルを作成します
2. 以下の内容をコピーして貼り付けます：

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/moving-help
JWT_SECRET=your-secret-key-here-change-in-production
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**重要**: `JWT_SECRET`は本番環境では必ず変更してください。ランダムな文字列を生成して使用してください。

### クライアント側（client/.env）

1. `client`フォルダに`.env`ファイルを作成します
2. 以下の内容をコピーして貼り付けます：

```
VITE_API_URL=http://localhost:5000
```

## 2. 依存関係のインストール

### サーバー側
```bash
cd server
npm install
```

### クライアント側
```bash
cd client
npm install
```

## 3. MongoDBの起動

### 方法A: MongoDBが既にインストールされている場合

**Windowsの場合:**
```bash
# MongoDBサービスを起動（管理者権限で実行）
net start MongoDB

# または、MongoDBがサービスとして登録されていない場合
mongod --dbpath "C:\data\db"
```

**Macの場合:**
```bash
brew services start mongodb-community
```

**Linuxの場合:**
```bash
sudo systemctl start mongod
```

### 方法B: MongoDBがインストールされていない場合

#### Windows:
1. [MongoDB公式サイト](https://www.mongodb.com/try/download/community)からMongoDB Community Serverをダウンロード
2. インストーラーを実行してインストール
3. インストール時に「Install MongoDB as a Service」を選択すると自動的に起動します

#### Mac:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu/Debian):
```bash
# MongoDBのリポジトリを追加
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# MongoDBをインストール
sudo apt-get update
sudo apt-get install -y mongodb-org

# MongoDBを起動
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 方法C: Dockerを使用する場合（推奨）

Dockerがインストールされている場合、以下のコマンドでMongoDBを起動できます：

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

停止する場合：
```bash
docker stop mongodb
docker rm mongodb
```

### MongoDBの動作確認

MongoDBが起動しているか確認するには：

```bash
# MongoDBシェルに接続
mongosh

# または古いバージョンの場合
mongo
```

接続できれば成功です。`exit`で終了できます。

## 4. サーバーとクライアントの起動

### サーバーの起動

**ターミナル1（PowerShell）を開いて：**

```powershell
cd "C:\Users\carav\Documents\飯奢るから引っ越し手伝ってサイト\server"
npm run dev
```

サーバーが起動すると、`Server is running on port 5000`というメッセージが表示されます。
**このターミナルは開いたままにしておいてください。**

### クライアントの起動（別のターミナルで）

**新しいターミナル2（PowerShell）を開いて：**

```powershell
cd "C:\Users\carav\Documents\飯奢るから引っ越し手伝ってサイト\client"
npm run dev
```

クライアントが起動すると、以下のようなメッセージが表示されます：
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## 5. ブラウザでサイトを開く

1. **ブラウザ（Chrome、Edge、Firefoxなど）を開く**
2. **アドレスバーに以下を入力：**
   ```
   http://localhost:5173
   ```
   または、ターミナル2に表示されたURLをコピーして貼り付け

3. **サイトが表示されます！**

### 確認ポイント

- ✅ ホームページに「引っ越し手伝いを探す」というタイトルが表示される
- ✅ 右上に「ログイン」「登録」ボタンが表示される
- ✅ 投稿一覧が表示される（まだ投稿がない場合は「投稿が見つかりませんでした」と表示）

### 注意事項

- **サーバーとクライアントの両方を起動したままにしておく必要があります**
- ターミナルを閉じると、サーバーまたはクライアントが停止します
- 停止する場合は、各ターミナルで`Ctrl + C`を押してください

## トラブルシューティング

### MongoDBに接続できない場合

1. MongoDBが起動しているか確認してください
2. `.env`ファイルの`MONGODB_URI`が正しいか確認してください
3. ファイアウォールがポート27017をブロックしていないか確認してください

### ポートが既に使用されている場合

- サーバーのポート（5000）が使用されている場合、`.env`ファイルの`PORT`を変更してください
- クライアントのポート（5173）が使用されている場合、Viteが自動的に別のポートを使用します

### 依存関係のインストールエラー

- Node.jsのバージョンが16以上であることを確認してください
- `npm cache clean --force`を実行してから再度`npm install`を試してください


