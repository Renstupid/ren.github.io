import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCY2b6wQzw8QH8oFuobsDTigRyHBLyvTVo",
  authDomain: "realtime-database-ab43b.firebaseapp.com",
  databaseURL: "https://realtime-database-ab43b-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "realtime-database-ab43b",
  storageBucket: "realtime-database-ab43b.firebasestorage.app",
  messagingSenderId: "20529421700",
  appId: "1:20529421700:web:514ac152dcb20ad45991d1"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

async function loginWithGoogle() {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request") {
      return;
    }
    if (err.code === "auth/unauthorized-domain") {
      alert("目前網域尚未加入 Firebase Authentication 的已授權網域。");
    } else if (err.code === "auth/popup-blocked") {
      alert("登入視窗被瀏覽器封鎖，請允許彈出視窗後再試一次。");
    } else {
      alert("登入失敗：" + err.message);
    }
    console.error("Google 登入錯誤：", err);
  }
}

async function logoutGoogle() {
  try {
    await signOut(auth);
  } catch (err) {
    alert("登出失敗：" + err.message);
    console.error("登出錯誤：", err);
  }
}

function initAuthNavbar() {
  const authBtn = document.getElementById("authBtn");
  const authUserName = document.getElementById("authUserName");

  if (!authBtn) return;

  if (!authBtn.dataset.bound) {
    authBtn.dataset.bound = "true";
    authBtn.addEventListener("click", () => {
      if (auth.currentUser) {
        logoutGoogle();
      } else {
        loginWithGoogle();
      }
    });
  }

  onAuthStateChanged(auth, (user) => {
    authBtn.disabled = false;
    if (user) {
      if (authUserName) {
        authUserName.textContent = user.displayName || "已登入";
        authUserName.hidden = false;
      }
      authBtn.textContent = "登出";
      authBtn.classList.add("logout");
    } else {
      if (authUserName) {
        authUserName.textContent = "";
        authUserName.hidden = true;
      }
      authBtn.textContent = "Google 登入";
      authBtn.classList.remove("logout");
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuthNavbar);
} else {
  initAuthNavbar();
}

export {
  app,
  auth,
  db,
  loginWithGoogle,
  logoutGoogle,
  onAuthStateChanged,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp
};