const DAY = 24 * 60 * 60 * 1000;

export async function pickBackground(query, history, pexelsKey) {
  const cooldownDays = Number(history.cooldown_days || 30);
  const cutoff = Date.now() - cooldownDays * DAY;
  const recentIds = new Set(
    (history.entries || [])
      .filter((entry) => entry.used_at && Date.parse(entry.used_at) >= cutoff)
      .map((entry) => String(entry.id))
  );

  if (pexelsKey) {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=40`;
    const res = await fetch(url, { headers: { Authorization: pexelsKey } });
    if (!res.ok) throw new Error(`Pexels API error ${res.status}: ${await res.text()}`);
    const json = await res.json();
    const photos = (json.photos || []).filter((p) => !recentIds.has(String(p.id)));
    if (photos.length) {
      const chosen = photos[Math.floor(Math.random() * photos.length)];
      return { id: String(chosen.id), src: chosen.src.large2x || chosen.src.large, source: "pexels" };
    }
  }

  // Fallback visual is intentionally not counted as a reusable Pexels asset.
  const seed = encodeURIComponent(`${query}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  return { id: `picsum-${seed}`, src: `https://picsum.photos/seed/${seed}/1080/1350`, source: "picsum_fallback" };
}

export function recordMedia(history, media) {
  if (media.source !== "pexels") return;
  history.entries ||= [];
  history.entries.push({ id: String(media.id), used_at: new Date().toISOString() });
  history.used_ids ||= [];
  history.used_ids.push(String(media.id));
  const cutoff = Date.now() - Number(history.cooldown_days || 30) * DAY;
  history.entries = history.entries.filter((entry) => Date.parse(entry.used_at) >= cutoff);
  history.used_ids = [...new Set(history.entries.map((entry) => String(entry.id)))];
}

export function pickVisualVariation(mood) {
  const presets = {
    teduh: { filter: "contrast(1.05) saturate(0.75) brightness(0.88)", zoom: "1.06" },
    evaluasi: { filter: "contrast(1.08) saturate(0.85) brightness(0.94)", zoom: "1.03" },
    fokus: { filter: "contrast(1.04) saturate(0.95) brightness(1.0)", zoom: "1.02" }
  };
  return presets[mood] || presets.evaluasi;
}
