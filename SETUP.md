# 環境設定與開發指南

## 1. 安裝依賴

```bash
npm install
```

---

## 2. Firebase 專案設定

### 2-1 建立 Firebase 專案
1. 到 [https://console.firebase.google.com](https://console.firebase.google.com)
2. 點「新增專案」→ 填入專案名稱 → 建立

### 2-2 啟用 Google 登入
1. 左側選單 → **Authentication** → **Sign-in method**
2. 點「Google」→ 啟用 → 填入「專案支援電子郵件」→ 儲存

### 2-3 設定授權網域
1. Authentication → **設定** → **授權網域**
2. 確認已有 `localhost`（開發用）
3. 部署 Vercel 後，加入你的 Vercel 網域（如 `naming-compass.vercel.app`）

### 2-4 啟用 Firestore
1. 左側選單 → **Firestore Database** → 建立資料庫
2. 選擇「正式版模式（Production mode）」→ 選擇地區（建議 `asia-east1`）→ 啟用
3. 前往「**規則**」分頁，貼入以下規則後發布：

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/data/{doc} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

### 2-5 取得 Web App 設定
1. 專案設定（齒輪圖示）→ **一般設定** → 往下拉到「您的應用程式」
2. 點「</> 網頁」→ 填入 App 名稱 → 註冊
3. 複製 `firebaseConfig` 物件內容

### 2-6 填入本機設定
```bash
cp firebase-config.example.js firebase-config.js
```
打開 `firebase-config.js`，將剛才複製的值填入對應欄位。

---

## 3. 本機開發

### 完整開發（含 AI 功能）
```bash
# 建立 .env.local，填入 Anthropic API Key
cp .env.example .env.local
# 編輯 .env.local，填入 ANTHROPIC_API_KEY=sk-ant-...

# 啟動（Vercel Dev 同時處理前端 + /api 路由）
npm run dev
```
開啟 [http://localhost:3000](http://localhost:3000)

### 只跑前端 UI（AI 功能不可用）
```bash
npm run dev:ui
```
開啟 [http://localhost:5173](http://localhost:5173)

---

## 4. 部署到 Vercel

### 4-1 連結 Vercel 專案
```bash
npx vercel link
```

### 4-2 設定環境變數
在 [Vercel Dashboard](https://vercel.com) → 你的專案 → **Settings → Environment Variables**，新增：

| 名稱 | 值 |
|------|----|
| `ANTHROPIC_API_KEY` | `sk-ant-...` |

### 4-3 Firebase config 上 Vercel
由於 `firebase-config.js` 不進 git，Vercel 無法自動取得。
**做法：在 Vercel 設定 Firebase 環境變數，並新增一個 `/api/firebase-config.js` 端點動態注入。**

（或：在 Vercel 的 Build & Development Settings → Root Directory 設定，並直接在 Vercel 的 File System 上傳 `firebase-config.js`，此方法較快但不優雅。）

建議做法見下節 §5。

### 4-4 部署
```bash
npx vercel --prod
```
或 push 到 GitHub，Vercel 自動觸發。

---

## 5. Vercel 上的 Firebase Config 注入（推薦）

在 Vercel 環境變數新增所有 Firebase 設定：

| 名稱 | 說明 |
|------|------|
| `FIREBASE_API_KEY` | apiKey |
| `FIREBASE_AUTH_DOMAIN` | authDomain |
| `FIREBASE_PROJECT_ID` | projectId |
| `FIREBASE_STORAGE_BUCKET` | storageBucket |
| `FIREBASE_MESSAGING_SENDER_ID` | messagingSenderId |
| `FIREBASE_APP_ID` | appId |

然後建立 `api/firebase-config.js`（serverless function），回傳 config JSON 給前端。前端改為 fetch 此端點取得 config，再初始化 Firebase。

---

## 6. 檔案結構說明

```
naming-compass/
├── index.html              # 主頁面
├── package.json            # npm 設定
├── vite.config.js          # Vite 設定
├── firebase-config.js      # ⚠ 本機用，不進 git
├── firebase-config.example.js  # 範本，進 git
├── .env.local              # ⚠ 本機用，不進 git（Anthropic Key）
├── .env.example            # 範本，進 git
├── .gitignore
├── css/style.css
├── js/
│   ├── firebase.js         # Auth + Firestore + 遮罩防護
│   └── main.js             # 主邏輯
├── libs/                   # 第三方命理庫（不動）
│   ├── lunar.js
│   ├── astronomy.js
│   └── iztro.js
└── api/
    └── ai.js               # Vercel serverless proxy（Anthropic）
```
