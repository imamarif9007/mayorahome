import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pickBackground, pickVisualVariation, recordMedia } from "./lib/media.mjs";
import { renderSlides } from "./lib/render.mjs";
import { sendToTelegram } from "./lib/telegram.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(rootDir, relative), "utf8"));
const writeJson = (relative, value) => fs.writeFileSync(path.join(rootDir, relative), JSON.stringify(value, null, 2) + "\n");

const config = readJson("config/accounts.json");
const bank = readJson("data/content_bank.json");
const history = readJson("data/media_history.json");
const logs = readJson("data/runs_log.json");

const runType = process.env.RUN_TYPE || "auto";
const targetAccount = process.env.TARGET_ACCOUNT || "ALL";
const overrideMood = process.env.OVERRIDE_MOOD || "";
const overrideLayout = process.env.OVERRIDE_LAYOUT || "";
const tgToken = process.env.TELEGRAM_BOT_TOKEN;
const globalChatId = process.env.TELEGRAM_CHAT_ID || config.telegram_default_chat_id;
const pexelsKey = process.env.PEXELS_API_KEY || "";

const allowedMoods = new Set(["fokus", "evaluasi", "teduh"]);
const allowedLayouts = new Set(["editorial", "split", "strip"]);
if (!["auto", "manual"].includes(runType)) throw new Error("RUN_TYPE harus auto atau manual.");
if (overrideMood && !allowedMoods.has(overrideMood)) throw new Error("OVERRIDE_MOOD tidak valid.");
if (overrideLayout && !allowedLayouts.has(overrideLayout)) throw new Error("OVERRIDE_LAYOUT tidak valid.");
if (!tgToken) throw new Error("Secret TELEGRAM_BOT_TOKEN belum diisi.");

const now = new Date();
const nowHour = Number(new Intl.DateTimeFormat("en-GB", {
  timeZone: config.timezone || "Asia/Jakarta", hour: "2-digit", hour12: false
}).format(now));
const defaultMood = nowHour < 11 ? "fokus" : nowHour < 18 ? "evaluasi" : "teduh";

function pickItem(account) {
  const candidates = bank.filter((item) => item.account_id === account.id && item.status === "READY");
  if (!candidates.length) return null;
  if (runType === "manual" && overrideMood) {
    const match = candidates.find((item) => item.mood === overrideMood);
    if (match) return match;
  }
  if (account.mode === "sequential") {
    return candidates.sort((a, b) => (a.episode || 0) - (b.episode || 0))[0];
  }
  if (account.mode === "mood_time") {
    const pool = candidates.filter((item) => item.mood === defaultMood);
    const usable = pool.length ? pool : candidates;
    return usable[Math.floor(Math.random() * usable.length)];
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function withinInterval(account) {
  const interval = Number(account.interval_hours || 0);
  if (!interval) return true;
  const previous = logs
    .filter((entry) => entry.account_id === account.id && entry.status === "OK")
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
  return !previous || (now.getTime() - Date.parse(previous.at)) >= interval * 3600 * 1000;
}

let changed = false;
let sentCount = 0;

for (const account of config.accounts) {
  if (targetAccount !== "ALL" && account.id !== targetAccount) continue;
  if (runType === "auto") {
    if (!account.auto_enabled) continue;
    const [startHour, endHour] = account.active_hours || [0, 23];
    if (nowHour < startHour || nowHour > endHour) continue;
    if (!withinInterval(account)) continue;
  }

  const item = pickItem(account);
  if (!item) {
    console.log(`Tidak ada konten READY untuk ${account.id}.`);
    continue;
  }

  const layout = overrideLayout && item.format === "carousel" ? overrideLayout : (item.layout || account.default_layout);
  if (item.format === "carousel" && !["editorial", "split", "strip"].includes(layout)) {
    throw new Error(`Layout carousel tidak valid untuk ${item.id}: ${layout}`);
  }
  const renderItem = { ...item, layout, mood: overrideMood || item.mood || defaultMood };

  const chatId = account.telegram_chat_id || globalChatId;
  if (!chatId) throw new Error(`Chat ID belum diisi untuk ${account.id}. Isi TELEGRAM_CHAT_ID di GitHub Secrets atau config/accounts.json.`);

  const mediaResolver = async (query, mood) => {
    const media = await pickBackground(query, history, pexelsKey);
    recordMedia(history, media);
    return { ...media, ...pickVisualVariation(mood) };
  };

  console.log(`Render ${item.id} untuk ${account.handle} dengan layout ${layout || "quote"}...`);
  const images = await renderSlides(rootDir, renderItem, account, mediaResolver);
  const caption = `[${runType.toUpperCase()} | ${account.handle} | ${item.id}]\n${item.caption || ""}\n\n${item.hashtags || ""}`;
  await sendToTelegram(tgToken, chatId, account.telegram_thread_id, images, caption);

  item.status = "STAGED_TG";
  item.posted_at = now.toISOString();
  logs.push({
    at: item.posted_at, run_type: runType, account_id: account.id,
    item_id: item.id, status: "OK", destination: "telegram"
  });
  changed = true;
  sentCount += 1;
}

if (changed) {
  writeJson("data/content_bank.json", bank);
  writeJson("data/media_history.json", history);
  writeJson("data/runs_log.json", logs.slice(-1000));
}
if (!sentCount) console.log("Tidak ada konten yang dikirim pada eksekusi ini.");
console.log(`Selesai. Konten terkirim: ${sentCount}. Status STAGED_TG berarti sudah dikirim ke Telegram, belum diposting ke Instagram/TikTok.`);
