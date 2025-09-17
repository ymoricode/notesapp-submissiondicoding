const BASE_URL = "https://notes-api.dicoding.dev/v2";

export async function getNotes() {
  const res = await fetch(`${BASE_URL}/notes`);
  return res.json();
}

export async function getArchivedNotes() {
  const res = await fetch(`${BASE_URL}/notes/archived`);
  return res.json();
}

export async function addNote(title, body) {
  const res = await fetch(`${BASE_URL}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, body }),
  });
  return res.json();
}

export async function deleteNote(id) {
  const res = await fetch(`${BASE_URL}/notes/${id}`, { method: "DELETE" });
  return res.json();
}

export async function archiveNote(id) {
  const res = await fetch(`${BASE_URL}/notes/${id}/archive`, {
    method: "POST",
  });
  return res.json();
}

export async function unarchiveNote(id) {
  const res = await fetch(`${BASE_URL}/notes/${id}/unarchive`, {
    method: "POST",
  });
  return res.json();
}
