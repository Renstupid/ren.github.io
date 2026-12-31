import {
  auth,
  db,
  doc,
  collection,
  addDoc,
  serverTimestamp,
  onAuthStateChanged
} from "./firebase-auth.js";
import {
  getDoc,
  setDoc,
  increment
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

const viewCountEl = document.getElementById("viewCount");
const statsRef = doc(db, "stats", "homepage");

// 1. 填入你自己的管理員 UID（登入時自動排除）
const ADMIN_UID = "aG6YSK3gLcMb2rHMeiWr4DQ99bH2";

// 2. 冷卻時間：24 小時內同一台瀏覽器只算 1 次
const COOLDOWN_MS = 24 * 60 * 60 * 1000;
const IGNORE_KEY = "ignore_view_count";
const LAST_COUNT_KEY = "homepage_last_counted_at";

// 透過網址參數開關「永遠排除這台瀏覽器」：
// 自己打開 https://renstupid.github.io/ren-web/?ignore=1 就能永久標記不計數
// 想恢復測試計數，打開 ?ignore=0 即可
function checkIgnoreFlag() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("ignore") === "1") {
    localStorage.setItem(IGNORE_KEY, "true");
    console.log("已設定：這台瀏覽器將不會計入瀏覽次數。");
  } else if (params.get("ignore") === "0") {
    localStorage.removeItem(IGNORE_KEY);
    console.log("已取消排除：這台瀏覽器恢復計入瀏覽次數。");
  }
}

// 透過公開 API 取得訪客 IP（失敗或被擋時回傳 "未知"）
async function fetchVisitorIP() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    if (!res.ok) return "未知";
    const data = await res.json();
    return data.ip || "未知";
  } catch {
    return "未知";
  }
}

async function trackVisit(user) {
  try {
    checkIgnoreFlag();

    const isIgnoredDevice = localStorage.getItem(IGNORE_KEY) === "true";
    const isAdmin = user && user.uid === ADMIN_UID;
    const lastCounted = Number(localStorage.getItem(LAST_COUNT_KEY) || "0");
    const isInCooldown = Date.now() - lastCounted < COOLDOWN_MS;

    // 只有「不是管理員、不是排除裝置、且已超過 24 小時冷卻」才會 +1 並記錄 IP
    if (!isIgnoredDevice && !isAdmin && !isInCooldown) {
      await setDoc(statsRef, { views: increment(1) }, { merge: true });

      const ip = await fetchVisitorIP();
      await addDoc(collection(db, "visitors"), {
        ip,
        page: window.location.pathname,
        uid: user ? user.uid : null,
        name: user ? (user.displayName || "已登入") : "未登入訪客",
        userAgent: navigator.userAgent.slice(0, 200),
        createdAt: serverTimestamp()
      });

      localStorage.setItem(LAST_COUNT_KEY, String(Date.now()));
    }

    // 無論有沒有 +1，都在頁尾顯示目前的總瀏覽次數
    if (viewCountEl) {
      const snap = await getDoc(statsRef);
      viewCountEl.textContent = snap.exists() ? snap.data().views : 0;
    }
  } catch (err) {
    console.error("訪客紀錄或瀏覽次數更新失敗：", err);
  }
}

// 等 Firebase 確認完登入狀態再執行一次，確保能準確判斷是不是你本人
let hasTracked = false;
onAuthStateChanged(auth, (user) => {
  if (hasTracked) return;
  hasTracked = true;
  trackVisit(user);
});