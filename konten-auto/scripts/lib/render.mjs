import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

function wmCss(pos = "bottom-right") {
  if (pos === "bottom-left") return "left:56px;bottom:44px;";
  if (pos === "top-right") return "right:56px;top:44px;";
  return "right:56px;bottom:44px;";
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}
function fill(template, values) {
  let html = template;
  for (const [key, value] of Object.entries(values)) {
    html = html.replaceAll(`{{${key}}}`, String(value ?? ""));
  }
  return html;
}

export async function renderSlides(rootDir, item, account, mediaResolver) {
  const outDir = path.join(rootDir, ".out", item.id);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const files = [];
  const wm = account.watermark || {};
  const common = {
    WM_TEXT: escapeHtml(wm.enabled === false ? "" : (wm.text || "")),
    WM_OPACITY: String(wm.enabled === false ? 0 : (wm.opacity ?? 0.4)),
    WM_POS: wmCss(wm.position)
  };

  try {
    if (item.format === "quote") {
      const tpl = fs.readFileSync(path.join(rootDir, "templates/quote.html"), "utf8");
      const bg = await mediaResolver(item.photo_query || item.mood, item.mood);
      const html = fill(tpl, {
        ...common, BG_SRC: escapeHtml(bg.src), FILTER_CSS: bg.filter, ZOOM: bg.zoom,
        QUOTE_TEXT: escapeHtml(item.quote_text || "")
      });
      const file = path.join(outDir, "slide-1.png");
      await page.setContent(html, { waitUntil: "networkidle" });
      await page.screenshot({ path: file, type: "png" });
      files.push(file);
    } else if (item.format === "carousel") {
      const layout = item.layout || account.default_layout || "split";
      const slides = item.slides || [];
      if (!slides.length) throw new Error(`Carousel ${item.id} tidak memiliki slides.`);
      if (layout === "strip") {
        const tpl = fs.readFileSync(path.join(rootDir, "templates/carousel-strip.html"), "utf8");
        for (let i = 0; i < slides.length; i += 2) {
          const s1 = slides[i], s2 = slides[i + 1] || slides[i];
          const b1 = await mediaResolver(s1.photo_query || item.mood, item.mood);
          const b2 = await mediaResolver(s2.photo_query || item.mood, item.mood);
          const html = fill(tpl, {
            ...common, BG_1: escapeHtml(b1.src), TAG_1: escapeHtml(s1.tag || ""),
            BG_2: escapeHtml(b2.src), TAG_2: escapeHtml(s2.tag || ""),
            FILTER_CSS: b1.filter
          });
          const file = path.join(outDir, `slide-${files.length + 1}.png`);
          await page.setContent(html, { waitUntil: "networkidle" });
          await page.screenshot({ path: file, type: "png" });
          files.push(file);
        }
      } else {
        const tplName = layout === "editorial" ? "carousel-editorial.html" : "carousel-split.html";
        const tpl = fs.readFileSync(path.join(rootDir, "templates", tplName), "utf8");
        for (let i = 0; i < slides.length; i++) {
          const slide = slides[i];
          const bg = await mediaResolver(slide.photo_query || item.mood, item.mood);
          const html = layout === "editorial"
            ? fill(tpl, {
                ...common, TAG: escapeHtml(slide.tag || `SLIDE ${i + 1}`),
                TITLE: escapeHtml(slide.title || slide.text || ""), SUB: escapeHtml(slide.sub || "")
              })
            : fill(tpl, {
                ...common, BG_SRC: escapeHtml(bg.src), FILTER_CSS: bg.filter,
                TAG: escapeHtml(slide.tag || `SLIDE ${i + 1}`), TEXT: escapeHtml(slide.text || "")
              });
          const file = path.join(outDir, `slide-${i + 1}.png`);
          await page.setContent(html, { waitUntil: "networkidle" });
          await page.screenshot({ path: file, type: "png" });
          files.push(file);
        }
      }
    } else {
      throw new Error(`Format konten tidak dikenal: ${item.format}`);
    }
  } finally {
    await browser.close();
  }
  return files;
}
