import fs from "node:fs";
import path from "node:path";

async function checkedFetch(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`Telegram API ${res.status}: ${await res.text()}`);
  const body = await res.json();
  if (!body.ok) throw new Error(`Telegram API error: ${JSON.stringify(body)}`);
  return body;
}

export async function sendToTelegram(token, chatId, threadId, files, captionText) {
  if (!files.length) throw new Error("Tidak ada file gambar untuk dikirim.");
  const base = `https://api.telegram.org/bot${token}`;
  const thread = threadId ? Number(threadId) : null;

  if (files.length === 1) {
    const form = new FormData();
    form.append("chat_id", String(chatId));
    if (thread) form.append("message_thread_id", String(thread));
    form.append("caption", captionText.slice(0, 1024));
    form.append("photo", new Blob([fs.readFileSync(files[0])], { type: "image/png" }), path.basename(files[0]));
    await checkedFetch(`${base}/sendPhoto`, { method: "POST", body: form });
    return;
  }

  // Telegram media groups accept 2–10 photos per request.
  for (let offset = 0; offset < files.length; offset += 10) {
    const chunk = files.slice(offset, offset + 10);
    if (chunk.length === 1) {
      const form = new FormData();
      form.append("chat_id", String(chatId));
      if (thread) form.append("message_thread_id", String(thread));
      form.append("photo", new Blob([fs.readFileSync(chunk[0])], { type: "image/png" }), path.basename(chunk[0]));
      await checkedFetch(`${base}/sendPhoto`, { method: "POST", body: form });
      continue;
    }
    const form = new FormData();
    const media = chunk.map((file, idx) => {
      const name = `file${idx}`;
      form.append(name, new Blob([fs.readFileSync(file)], { type: "image/png" }), path.basename(file));
      return { type: "photo", media: `attach://${name}` };
    });
    form.append("chat_id", String(chatId));
    if (thread) form.append("message_thread_id", String(thread));
    form.append("media", JSON.stringify(media));
    await checkedFetch(`${base}/sendMediaGroup`, { method: "POST", body: form });
  }

  const body = { chat_id: String(chatId), text: captionText.slice(0, 4096) };
  if (thread) body.message_thread_id = thread;
  await checkedFetch(`${base}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
}
