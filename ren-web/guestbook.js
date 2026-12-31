import {
  auth,
  db,
  loginWithGoogle,
  onAuthStateChanged,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp
} from "./firebase-auth.js";

const loginPrompt = document.getElementById("loginPrompt");
const inlineLoginBtn = document.getElementById("inlineLoginBtn");
const commentForm = document.getElementById("commentForm");
const postingAs = document.getElementById("postingAs");
const commentInput = document.getElementById("commentInput");
const charCount = document.getElementById("charCount");
const submitBtn = document.getElementById("submitBtn");
const formStatus = document.getElementById("formStatus");
const commentList = document.getElementById("commentList");

let currentUser = null;
let latestSnapshot = null;

function formatTime(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") {
    return "剛剛";
  }
  return timestamp.toDate().toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function setStatus(message, isError = false) {
  formStatus.textContent = message;
  formStatus.classList.toggle("error", isError);
}

// 使用 createElement + textContent 防止惡意 HTML/JS 腳本注入
function renderComments() {
  if (!latestSnapshot) return;

  commentList.innerHTML = "";

  if (latestSnapshot.empty) {
    const empty = document.createElement("p");
    empty.className = "empty-msg";
    empty.textContent = "目前還沒有留言，快來留第一則吧！";
    commentList.appendChild(empty);
    return;
  }

  latestSnapshot.forEach((docSnap) => {
    const data = docSnap.data();

    const card = document.createElement("article");
    card.className = "comment-card";

    const meta = document.createElement("div");
    meta.className = "comment-meta";

    const info = document.createElement("div");
    info.className = "comment-info";

    const author = document.createElement("span");
    author.className = "comment-author";
    author.textContent = data.author || "匿名使用者";

    const time = document.createElement("span");
    time.className = "comment-time";
    time.textContent = formatTime(data.createdAt);

    info.appendChild(author);
    info.appendChild(time);
    meta.appendChild(info);

    // 只有留言作者本人會看到刪除按鈕（後端 Security Rules 也會再驗證一次）
    if (currentUser && currentUser.uid === data.uid) {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-btn";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", async () => {
        if (!confirm("確定要刪除這則留言嗎？")) return;
        delBtn.disabled = true;
        try {
          await deleteDoc(doc(db, "comments", docSnap.id));
        } catch (err) {
          alert("刪除失敗：" + err.message);
          delBtn.disabled = false;
        }
      });
      meta.appendChild(delBtn);
    }

    const body = document.createElement("p");
    body.className = "comment-text";
    body.textContent = data.text || "";

    card.appendChild(meta);
    card.appendChild(body);
    commentList.appendChild(card);
  });
}

// 頁面內登入按鈕
inlineLoginBtn?.addEventListener("click", () => {
  loginWithGoogle();
});

// 字數統計
commentInput?.addEventListener("input", () => {
  charCount.textContent = `${commentInput.value.length} / 500`;
});

// 監聽登入狀態
onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    loginPrompt.hidden = true;
    commentForm.hidden = false;
    postingAs.textContent = user.displayName || "已登入使用者";
  } else {
    loginPrompt.hidden = false;
    commentForm.hidden = true;
    postingAs.textContent = "";
    setStatus("");
  }
  renderComments();
});

// 送出留言
commentForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) {
    setStatus("請先登入後再留言。", true);
    return;
  }

  const text = commentInput.value.trim();
  if (!text) {
    setStatus("留言內容不能是空白。", true);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "送出中...";
  setStatus("");

  try {
    await addDoc(collection(db, "comments"), {
      author: currentUser.displayName || "匿名使用者",
      uid: currentUser.uid,
      text,
      createdAt: serverTimestamp()
    });
    commentInput.value = "";
    charCount.textContent = "0 / 500";
    setStatus("留言已送出！");
  } catch (err) {
    console.error("送出留言失敗：", err);
    setStatus("送出失敗：" + err.message, true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "送出留言";
  }
});

// 即時監聽 Firestore 留言集合（最新在最上面）
const commentsQuery = query(collection(db, "comments"), orderBy("createdAt", "desc"));
onSnapshot(
  commentsQuery,
  (snapshot) => {
    latestSnapshot = snapshot;
    renderComments();
  },
  (err) => {
    console.error("讀取留言失敗：", err);
    commentList.innerHTML = "";
    const errMsg = document.createElement("p");
    errMsg.className = "empty-msg error";
    errMsg.textContent = "讀取留言失敗，請檢查 Firestore 是否已建立與安全規則設定。";
    commentList.appendChild(errMsg);
  }
);

import { getDoc } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

const viewCountEl = document.getElementById("viewCount");
if (viewCountEl) {
  getDoc(doc(db, "stats", "homepage"))
    .then((snap) => {
      viewCountEl.textContent = snap.exists() ? snap.data().views : 0;
    })
    .catch((err) => console.error("讀取瀏覽次數失敗：", err));
}