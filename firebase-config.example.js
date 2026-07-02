// Firebase 專案設定範本
// 複製此檔為 firebase-config.js，填入你的專案資料（勿提交 firebase-config.js 至 git）
//
// 取得步驟：
//   1. 到 https://console.firebase.google.com 建立專案
//   2. 啟用 Authentication → Google 登入方式
//   3. 啟用 Firestore Database（Production mode）
//   4. 專案設定 → 你的應用程式 → 複製 firebaseConfig 貼入下方
//   5. Firestore 規則改為（保護每人資料）：
//
//      rules_version = '2';
//      service cloud.firestore {
//        match /databases/{database}/documents {
//          match /users/{uid}/data/{doc} {
//            allow read, write: if request.auth != null && request.auth.uid == uid;
//          }
//        }
//      }
//
// Vercel 部署：
//   在 Vercel Dashboard → Settings → Environment Variables
//   加入以下變數（供 serverless proxy 用，若只用前端直接填 key 則不需要）：
//   ANTHROPIC_API_KEY = sk-ant-...

const FIREBASE_CONFIG = {
  apiKey:            "",
  authDomain:        "",
  projectId:         "",
  storageBucket:     "",
  messagingSenderId: "",
  appId:             ""
};
