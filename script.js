import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Config dari project Firebase kamu
const firebaseConfig = {
  apiKey: "AIzaSyA52oOvj4avUpdmS_6bA1fDP6Fo88mZXoo",
  authDomain: "congratulations-project.firebaseapp.com",
  projectId: "congratulations-project",
  storageBucket: "congratulations-project.firebasestorage.app",
  messagingSenderId: "751051799263",
  appId: "1:751051799263:web:6fb5c038475db62e2d476a"
};

// Inisialisasi
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const messagesCol = collection(db, "messages");

// Elemen DOM
const form = document.getElementById("messageForm");
const nameInput = document.getElementById("senderName");
const textInput = document.getElementById("messageText");
const messagesList = document.getElementById("messagesList");
const submitBtn = document.getElementById("submitBtn");

function escapeHTML(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function formatDate(timestamp) {
  if (!timestamp) return "Baru saja";
  const date = timestamp.toDate();
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// 1. Baca data secara real-time
const q = query(messagesCol, orderBy("createdAt", "desc"));
onSnapshot(q, (snapshot) => {
  messagesList.innerHTML = "";

  if (snapshot.empty) {
    messagesList.innerHTML = `
      <div class="empty-state">Belum ada ucapan. Jadilah yang pertama mengirim pesan!</div>
    `;
    return;
  }

  snapshot.forEach((docSnap) => {
    const msg = docSnap.data();
    const card = document.createElement("div");
    card.className = "message-card";

    card.innerHTML = `
      <div class="message-header">
        <span class="message-sender">${escapeHTML(msg.name)}</span>
        <span class="message-time">${formatDate(msg.createdAt)}</span>
      </div>
      <p class="message-content">${escapeHTML(msg.text)}</p>
    `;

    messagesList.appendChild(card);
  });
});

// 2. Simpan pesan baru
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const text = textInput.value.trim();

  if (!name || !text) return;

  submitBtn.disabled = true;
  submitBtn.innerText = "Mengirim...";

  try {
    await addDoc(messagesCol, {
      name: name,
      text: text,
      createdAt: serverTimestamp()
    });

    form.reset();
    nameInput.focus();
  } catch (error) {
    console.error("Gagal mengirim pesan:", error);
    alert("Terjadi kesalahan saat mengirim pesan. Coba lagi.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerText = "Kirim Pesan";
  }
});