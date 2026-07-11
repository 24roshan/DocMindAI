const BASE = import.meta.env.VITE_API_URL || "/api";

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) throw new Error((await res.json()).error || "Upload failed");
  return res.json();
}

export async function askQuestion(question) {
  const res = await fetch(`${BASE}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });

  if (!res.ok) throw new Error((await res.json()).error || "Query failed");
  return res.json();
}
