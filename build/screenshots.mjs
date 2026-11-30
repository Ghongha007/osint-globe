// node --experimental-websocket build/screenshots.mjs PORT URL OUTDIR : docs/screenshot.jpg and og.jpg (1200x630)
import fs from "node:fs";
const [port, url, out] = process.argv.slice(2);
let ver; for (let i = 0; i < 40 && !ver; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await new Promise(r => setTimeout(r, 500)); } }
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}, sessionId) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
const { result: { sessionId: s } } = await send("Target.attachToTarget", { targetId, flatten: true });
await send("Page.enable", {}, s); await send("Runtime.enable", {}, s);
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }, s)).result?.result?.value;
const shot = async (file, q = 90) => { const r = await send("Page.captureScreenshot", { format: "jpeg", quality: q }, s); fs.writeFileSync(`${out}\\${file}`, Buffer.from(r.result.data, "base64")); };
const still = `(() => { const G = window.__GLOBE_TEST; G.S.spin = false; G.S.rot = [-72, -22]; G.S.zoom = 1; G.render(); })()`;
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, s);
await send("Page.navigate", { url }, s); await wait(2500); await ev(still); await wait(300); await shot("docs\\screenshot.jpg");
console.log("page scrolls at 1440x900:", await ev("document.documentElement.scrollHeight > innerHeight"), await ev("document.documentElement.scrollHeight"));
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false }, s);
await send("Page.navigate", { url: "about:blank" }, s); await send("Page.navigate", { url }, s); await wait(2500);
await ev(`(() => { const st = document.createElement("style"); st.textContent = "footer,.hint,.controls,.search,.more{display:none!important} .wrap{padding-top:54px;grid-template-rows:auto auto auto} #globe{max-width:560px!important} .card{display:none} h1{font-size:3.4rem} .lede{font-size:1.25rem} body{overflow:hidden} .chips{gap:6px;max-width:470px} .chips a{padding:5px 11px;font-size:15px}"; document.head.appendChild(st); })()`);
await wait(500); await ev(still); await wait(300); await shot("og.jpg", 88);
send("Browser.close"); setTimeout(() => process.exit(0), 400);
