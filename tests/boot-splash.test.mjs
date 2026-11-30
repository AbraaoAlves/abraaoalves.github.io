import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Browser check against the static export: the splash on `/` exists to hide
// the page until the locale redirect lands, so no frame may show the card
// through it. Needs `bun run build` (out/) and a local Chrome; skipped, with a
// warning, when either is missing.

const OUT = join(import.meta.dir, "..", "out");
const CHROME = [process.env.CHROME_BIN, "google-chrome", "chromium", "chromium-browser"]
  .filter(Boolean)
  .find((bin) => Bun.which(bin));
const ready = existsSync(join(OUT, "index.html")) && Boolean(CHROME);
if (!ready) {
  console.warn("boot-splash test skipped: run `bun run build` and install Chrome (or set CHROME_BIN).");
}

// Runs in the page every frame. While the URL is still `/`, the point over the
// name and the theme toggle must hit the splash; afterwards, the name itself.
const PROBE = `
  window.__probe = { framesOnRoot: 0, leaks: [], reachedLocale: false, nameHitAfter: false };
  const inSplash = (el) => !!el && !!el.closest("#boot-splash");
  const hitAt = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return undefined;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return undefined;
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  };
  const tick = () => {
    const p = window.__probe;
    if (location.pathname === "/") {
      for (const sel of [".foot-cta", ".foot-theme"]) {
        const hit = hitAt(sel);
        if (hit === undefined) continue;
        p.framesOnRoot++;
        if (!inSplash(hit)) p.leaks.push(Math.round(performance.now()) + "ms " + sel);
      }
    } else {
      p.reachedLocale = true;
      const hit = hitAt(".foot-cta");
      p.nameHitAfter = !!hit && !!hit.closest(".foot-cta");
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
`;

let server;
let chrome;
let ws;
let nextId = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

beforeAll(async () => {
  if (!ready) return;
  // GitHub Pages-like: extensionless paths resolve to `<path>.html`.
  server = Bun.serve({
    port: 0,
    async fetch(req) {
      const path = decodeURIComponent(new URL(req.url).pathname);
      const candidates = path.endsWith("/") ? [`${path}index.html`] : [path, `${path}.html`];
      for (const candidate of candidates) {
        const file = Bun.file(join(OUT, candidate));
        if (await file.exists()) return new Response(file);
      }
      return new Response("not found", { status: 404 });
    },
  });

  const port = 9200 + Math.floor(Math.random() * 700);
  chrome = Bun.spawn(
    [CHROME, "--headless=new", "--disable-gpu", "--no-first-run", `--remote-debugging-port=${port}`,
      `--user-data-dir=/tmp/boot-splash-test-${port}`, "--window-size=1215,860", "about:blank"],
    { stdout: "ignore", stderr: "ignore" }
  );
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    try {
      const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = tabs.find((t) => t.type === "page");
    } catch {}
    if (!target) await Bun.sleep(100);
  }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    }
  };
  await new Promise((resolve) => (ws.onopen = resolve));
}, 20_000);

afterAll(() => {
  ws?.close();
  chrome?.kill();
  server?.stop(true);
});

describe("boot splash on /", () => {
  test.skipIf(!ready)(
    "covers the card on every frame until the locale redirect, then gets out of the way",
    async () => {
      await send("Page.enable");
      await send("Network.setCacheDisabled", { cacheDisabled: true });
      // A slow CPU widens the pre-redirect window, as on a mid-range phone.
      await send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await send("Page.addScriptToEvaluateOnNewDocument", { source: PROBE });
      await send("Page.navigate", { url: `http://localhost:${server.port}/` });

      let probe;
      for (let i = 0; i < 100; i++) {
        await Bun.sleep(100);
        const res = await send("Runtime.evaluate", {
          expression: "JSON.stringify(window.__probe ?? null)",
          returnByValue: true,
        });
        probe = JSON.parse(res.result.value);
        if (probe?.reachedLocale && probe.nameHitAfter) break;
      }

      expect(probe.framesOnRoot).toBeGreaterThan(0);
      expect(probe.leaks).toEqual([]);
      expect(probe.reachedLocale).toBe(true);
      expect(probe.nameHitAfter).toBe(true);
    },
    20_000
  );
});
