import {
  auth,
  db,
  doc,
  collection,
  addDoc,
  serverTimestamp
} from "./firebase-auth.js";
import {
  getDoc,
  setDoc,
  increment
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

const viewCountEl = document.getElementById("viewCount");
const statsRef = doc(db, "stats", "homepage");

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

async function trackVisit() {
  try {
    // 同一分頁重新整理不重複記錄（想每次重整都記，就把這個 if 拿掉）
    if (!sessionStorage.getItem("homepage_counted")) {
      // 1. 瀏覽次數 +1
      await setDoc(statsRef, { views: increment(1) }, { merge: true });

      // 2. 取得 IP 並寫入 visitors 集合（只有後台/管理員看得到）
      const ip = await fetchVisitorIP();
      const user = auth.currentUser;

      await addDoc(collection(db, "visitors"), {
        ip,
        page: window.location.pathname,
        uid: user ? user.uid : null,
        name: user ? (user.displayName || "已登入") : "未登入訪客",
        userAgent: navigator.userAgent.slice(0, 200),
        createdAt: serverTimestamp()
      });

      sessionStorage.setItem("homepage_counted", "true");
    }

    // 讀取並顯示總瀏覽次數
    if (viewCountEl) {
      const snap = await getDoc(statsRef);
      viewCountEl.textContent = snap.exists() ? snap.data().views : 0;
    }
  } catch (err) {
    console.error("訪客紀錄或瀏覽次數更新失敗：", err);
  }
}

trackVisit();