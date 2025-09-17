import "./styles/styles.css";
import "./components/loading-indicator.js";

const BASE_URL = "https://notes-api.dicoding.dev/v2";

function formatDate(dateString) {
  const options = { year: "numeric", month: "long", day: "numeric" };
  return new Date(dateString).toLocaleDateString("id-ID", options);
}

class NoteCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    const title = this.getAttribute("title") || "No Title";
    const body = this.getAttribute("body") || "No Content";
    const createdAt =
      this.getAttribute("created-at") || new Date().toISOString();
    const id = this.getAttribute("note-id");

    this.shadowRoot.innerHTML = `
      <style>
        .note-card {
          background-color: white;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s, box-shadow 0.2s;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        .note-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }
        .note-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 10px;
          color: #2c3e50;
        }
        .note-body {
          flex-grow: 1;
          margin-bottom: 15px;
          color: #555;
          white-space: pre-line;
        }
        .note-date {
          font-size: 12px;
          color: #888;
          margin-bottom: 10px;
        }
        .delete-btn {
          background: #e74c3c;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          transition: background 0.3s;
        }
        .delete-btn:hover {
          background: #c0392b;
        }
      </style>
      <div class="note-card">
        <div class="note-title">${title}</div>
        <div class="note-body">${body}</div>
        <div class="note-date">Dibuat: ${formatDate(createdAt)}</div>
        <button class="delete-btn">Hapus</button>
      </div>
    `;

    this.shadowRoot
      .querySelector(".delete-btn")
      .addEventListener("click", () => {
        this.dispatchEvent(
          new CustomEvent("delete-note", {
            bubbles: true,
            composed: true,
            detail: { id },
          })
        );
      });
  }
}

class NoteForm extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <style>
        .form-container {
          background-color: white;
          padding: 25px;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          margin-bottom: 30px;
        }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; font-weight: 600; }
        input[type="text"], textarea {
          width: 100%; padding: 10px; border: 1px solid #ddd;
          border-radius: 5px; font-size: 16px;
        }
        textarea { min-height: 150px; resize: vertical; }
        button {
          background-color: #4CAF50; color: white; border: none;
          padding: 12px 20px; border-radius: 5px; cursor: pointer;
          font-size: 16px; font-weight: 600; transition: background-color 0.3s;
        }
        button:hover { background-color: #45a049; }
      </style>
      <div class="form-container">
        <h2>Tambah Catatan Baru</h2>
        <form id="note-form">
          <div class="form-group">
            <label for="title">Judul</label>
            <input type="text" id="title" name="title" required>
          </div>
          <div class="form-group">
            <label for="body">Isi Catatan</label>
            <textarea id="body" name="body" required></textarea>
          </div>
          <button type="submit">Tambah Catatan</button>
        </form>
      </div>
    `;

    this.shadowRoot
      .getElementById("note-form")
      .addEventListener("submit", (e) => {
        e.preventDefault();
        const title = this.shadowRoot.getElementById("title").value;
        const body = this.shadowRoot.getElementById("body").value;

        if (title && body) {
          this.dispatchEvent(
            new CustomEvent("note-added", {
              detail: { title, body },
              bubbles: true,
              composed: true,
            })
          );
          this.shadowRoot.getElementById("title").value = "";
          this.shadowRoot.getElementById("body").value = "";
        }
      });
  }
}

class AppHeader extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <style>
        .app-header {
          background-color: #1e177f;
          color: white;
          padding: 20px 0;
          margin-bottom: 30px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        }
        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .app-title { font-size: 24px; font-weight: bold; }
        .notes-count {
          font-size: 16px;
          background-color: rgba(255, 255, 255, 0.2);
          padding: 5px 10px;
          border-radius: 20px;
        }
      </style>
      <header class="app-header">
        <div class="header-content">
          <div class="app-title">Aplikasi Catatan</div>
          <div class="notes-count" id="notes-count">0 Catatan</div>
        </div>
      </header>
    `;
  }

  updateCount(count) {
    this.shadowRoot.getElementById(
      "notes-count"
    ).textContent = `${count} Catatan`;
  }
}

customElements.define("note-card", NoteCard);
customElements.define("note-form", NoteForm);
customElements.define("app-header", AppHeader);

// tampilkan catatan
async function fetchNotes() {
  const loading = document.getElementById("loading");
  loading.style.display = "block";
  try {
    const res = await fetch(`${BASE_URL}/notes`);
    const data = await res.json();
    displayNotes(data.data);
  } catch (err) {
    console.error(err);
  } finally {
    loading.style.display = "none";
  }
}

function displayNotes(notes) {
  const notesContainer = document.getElementById("notes-container");
  notesContainer.innerHTML = "";
  notes.forEach((note) => {
    const noteElement = document.createElement("note-card");
    noteElement.setAttribute("title", note.title);
    noteElement.setAttribute("body", note.body);
    noteElement.setAttribute("created-at", note.createdAt);
    noteElement.setAttribute("note-id", note.id);
    notesContainer.appendChild(noteElement);
  });
  const appHeader = document.querySelector("app-header");
  appHeader.updateCount(notes.length);
}

document.addEventListener("DOMContentLoaded", () => {
  fetchNotes();

  const noteForm = document.querySelector("note-form");
  noteForm.addEventListener("note-added", async (e) => {
    const { title, body } = e.detail;
    const loading = document.getElementById("loading");
    loading.style.display = "block";

    try {
      await fetch(`${BASE_URL}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, body }),
      });
      await fetchNotes();
    } catch (err) {
      console.error("Gagal menambah catatan:", err);
    } finally {
      loading.style.display = "none";
    }
  });

  document
    .getElementById("notes-container")
    .addEventListener("delete-note", async (e) => {
      const { id } = e.detail;
      const loading = document.getElementById("loading");
      loading.style.display = "block";

      try {
        await fetch(`${BASE_URL}/notes/${id}`, {
          method: "DELETE",
        });
        await fetchNotes();
      } catch (err) {
        console.error("Gagal menghapus catatan:", err);
      } finally {
        loading.style.display = "none";
      }
    });
});
