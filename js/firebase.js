// Firebase Auth + Firestore helpers
// 含 overlay 強制保護：未登入時，overlay 永遠顯示於最上層
// 依賴：index.html 載入 Firebase compat CDN + firebase-config.js

(function () {
  /* ===== Overlay 保護層 ===== */
  let _authed = false;
  let _overlay = null;

  // 使用 !important 確保任何外部樣式無法覆蓋 overlay
  const _FORCE_SHOW_STYLE =
    "position:fixed!important;" +
    "inset:0!important;" +
    "z-index:2147483647!important;" +
    "display:flex!important;" +
    "align-items:center!important;" +
    "justify-content:center!important;" +
    "background:rgba(0,0,0,.7)!important;" +
    "backdrop-filter:blur(6px)!important;" +
    "pointer-events:all!important;";

  function _enforceOverlay() {
    if (_authed) return;
    if (!_overlay) return;
    // 若 overlay 已被移出 DOM，重新附加至 body
    if (!document.body.contains(_overlay)) {
      document.body.appendChild(_overlay);
    }
    // 強制覆寫 style 屬性，防止被外部修改
    _overlay.setAttribute("style", _FORCE_SHOW_STYLE);
  }

  // 定期備援檢查，每 400ms 確保 overlay 存在
  let _guardInterval = null;

  function _startGuard() {
    _overlay = document.getElementById("authOverlay");
    if (!_overlay) return;

    // 監聽 overlay 自身屬性變化（防止被隱藏或移除 class）
    const observer = new MutationObserver(function () {
      if (!_authed) _enforceOverlay();
    });

    observer.observe(_overlay, {
      attributes: true,
      attributeFilter: ["style", "class", "hidden"],
    });

    // 監聽 body 子節點變化（防止 overlay 被移除）
    observer.observe(document.body, { childList: true });

    // 監聽 documentElement 子節點變化
    observer.observe(document.documentElement, { childList: true });

    // 備援 interval，防止 MutationObserver 被繞過
    _guardInterval = setInterval(_enforceOverlay, 400);

    // 初始執行
    _enforceOverlay();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _startGuard);
  } else {
    _startGuard();
  }

  /* ===== 對外介面 ===== */

  window.showOverlay = function () {
    _authed = false;
    _enforceOverlay();
  };

  window.hideOverlay = function () {
    _authed = true;
    if (_overlay) {
      _overlay.setAttribute("style", "display:none!important;");
    }
  };

  /* ===== Firebase 初始化 ===== */
  if (typeof FIREBASE_CONFIG === "undefined" || !FIREBASE_CONFIG.projectId) {
    // firebase-config.js 未設定：overlay 仍然運作，但顯示錯誤說明
    console.info("firebase-config.js 未設定，略過 Firebase 初始化。");
    const note = document.getElementById("authModalNote");
    if (note) {
      note.textContent = "請先設定 firebase-config.js 才能使用系統";
      note.style.color = "#c0392b";
    }
    // 保持 overlay 顯示，並提供空函式讓 main.js 不報錯
    window.saveToFirestore = async function () {};
    window.loadFromFirestore = async function () { return null; };
    window.initAuth = function (onLogin, onLogout) { onLogout(); };
    window.signInWithGoogle = function () { return Promise.reject(new Error("Firebase 未設定")); };
    window.fbSignOut = function () { return Promise.resolve(); };
    return;
  }

  try {
    firebase.initializeApp(FIREBASE_CONFIG);
  } catch (e) {
    // 避免重複初始化（熱重載環境）
    if (!/already exists/.test(e.message)) console.error("Firebase init:", e);
  }

  const _auth = firebase.auth();
  const _db = firebase.firestore();
  let _uid = null;

  function _ref() {
    return _uid ? _db.doc("users/" + _uid + "/data/state") : null;
  }

  window.saveToFirestore = async function (data) {
    const ref = _ref();
    if (!ref) return;
    try {
      await ref.set(data);
    } catch (e) {
      console.warn("Firestore write:", e.message);
    }
  };

  window.loadFromFirestore = async function () {
    const ref = _ref();
    if (!ref) return null;
    try {
      const snap = await ref.get();
      return snap.exists ? snap.data() : null;
    } catch (e) {
      console.warn("Firestore read:", e.message);
      return null;
    }
  };

  window.initAuth = function (onLogin, onLogout) {
    _auth.onAuthStateChanged(function (user) {
      _uid = user ? user.uid : null;
      if (user) {
        hideOverlay();
        onLogin(user);
      } else {
        showOverlay();
        onLogout();
      }
    });
  };

  window.signInWithGoogle = function () {
    return _auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  };

  window.fbSignOut = function () {
    return _auth.signOut();
  };
})();
