// node --experimental-websocket build/browser_check.mjs PORT URL OUTDIR  : drives the page in headless Chrome
import fs from "node:fs";
const [port, url, out] = process.argv.slice(2);
let ver; for (let i = 0; i < 40 && !ver; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await new Promise(r => setTimeout(r, 500)); } }
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") logs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") logs.push("console: " + JSON.stringify(m.params.args.map(a => a.value)));
  if (m.method === "Network.requestWillBeSent" && !m.params.request.url.startsWith(new URL(url).origin) && !m.params.request.url.startsWith("data:")) logs.push("outside request: " + m.params.request.url); };
const send = (method, params = {}, sessionId) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
const { result: { sessionId: s } } = await send("Target.attachToTarget", { targetId, flatten: true });
await send("Page.enable", {}, s); await send("Runtime.enable", {}, s); await send("Network.enable", {}, s);
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }, s)).result?.result?.value;
const shot = async (name) => { const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 88 }, s); fs.writeFileSync(`${out}\\${name}.jpg`, Buffer.from(r.result.data, "base64")); };
const view = (w, h, mobile = false) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile }, s);
const mouse = async (type, x, y, extra = {}) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, ...extra }, s);
const pos = async (lon, lat) => ev(`(() => { const p = window.__GLOBE_TEST.project([${lon}, ${lat}]), r = document.getElementById("globe").getBoundingClientRect(); return [r.left + p[0], r.top + p[1]]; })()`);
const click = async (lon, lat, recentre = true) => { if (recentre) await ev(`(() => { const G = window.__GLOBE_TEST; G.S.anim = null; G.S.zoom = 1.6; G.S.rot = [${-lon}, ${-lat}]; G.render(); })()`);
  const [x, y] = await pos(lon, lat); await mouse("mouseMoved", x, y); await wait(120); await mouse("mousePressed", x, y); await mouse("mouseReleased", x, y); await wait(1300); };

await view(1440, 900); await send("Page.navigate", { url }, s); await wait(2500);
// a second click opens the list in a new tab; record it instead, so this tab stays in front (screenshots hang otherwise)
await ev(`window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }`);
console.log("stats:", await ev(`document.getElementById("stats").textContent`), "| chips:", await ev(`document.querySelectorAll("#lists a").length`));
await ev(`window.__GLOBE_TEST.S.spin = false`); await shot("1-first");
const [hx, hy] = await pos(78, 22); await mouse("mouseMoved", hx, hy); await wait(300);
console.log("hover India tip:", await ev(`document.getElementById("tip").textContent`)); await shot("2-hover-india");
await click(78, 22, false); console.log("after click India:", await ev(`document.getElementById("card").innerText.replace(/\\n+/g, " | ")`), "| hash", await ev("location.hash")); await shot("3-india");
await click(37.9, 0.5); console.log("after click Kenya:", await ev(`document.getElementById("card").innerText.replace(/\\n+/g, " | ")`));
console.log("suggest link:", await ev(`document.querySelector("#card a.btn").href`)); await shot("4-kenya");
await click(75.0, 35.3); console.log("click Gilgit-Baltistan ->", await ev(`document.querySelector("#card h2").textContent`));
await click(34.1, 45.2); console.log("click Crimea ->", await ev(`document.querySelector("#card h2").textContent`));
await click(-13.0, 25.0); console.log("click Western Sahara ->", await ev(`document.getElementById("card").innerText.replace(/\\n+/g, " | ").slice(0, 90)`));
await click(-42, 72); console.log("click Greenland ->", await ev(`document.getElementById("card").innerText.replace(/\\n+/g, " | ").slice(0, 110)`));
await click(121.0, 23.8); console.log("click Taiwan ->", await ev(`document.getElementById("card").innerText.replace(/\\n+/g, " | ").slice(0, 60)`));
await click(20.9, 42.6); console.log("click Kosovo area ->", await ev(`document.querySelector("#card h2").textContent`));
await click(105, 35); await click(105, 35, false); console.log("second click on China opens:", await ev(`window.__opened.at(-1)`));
await ev(`(() => { const q = document.getElementById("q"); q.focus(); q.value = "ira"; q.dispatchEvent(new Event("input")); })()`); await wait(200);
console.log("search 'ira':", await ev(`[...document.querySelectorAll("#results li")].map(l => l.innerText.replace(/\\n/g, " ")).join("; ")`)); await shot("5-search");
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 }, s); await wait(1300);
console.log("search Enter ->", await ev(`document.querySelector("#card h2").textContent`));
await ev(`location.hash = "#gb"`); await wait(1300); console.log("hash change ->", await ev(`document.querySelector("#card h2").textContent`));
// faults found in review: Escape then Enter in the search box, a badly formed link, other names, small islands
await ev(`(() => { const q = document.getElementById("q"); q.focus(); q.value = "ind"; q.dispatchEvent(new Event("input")); })()`); await wait(150);
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }, s); await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 }, s); await wait(200);
console.log("Escape then Enter: card still", await ev(`document.querySelector("#card h2").textContent`), "| results hidden:", await ev(`document.getElementById("results").hidden`));
await ev(`location.hash = "#%E0"`); await wait(400); await ev(`location.hash = "#aq"`); await wait(400); console.log("bad link and #aq ignored: card still", await ev(`document.querySelector("#card h2").textContent`));
for (const w of ["turkey", "uk", "burma", "chagos"]) { await ev(`(() => { const q = document.getElementById("q"); q.value = "${w}"; q.dispatchEvent(new Event("input")); })()`); await wait(120);
  console.log(`search '${w}':`, await ev(`[...document.querySelectorAll("#results li span:first-child")].map(l => l.textContent).join("; ")`)); }
await ev(`(() => { const q = document.getElementById("q"); q.value = ""; q.dispatchEvent(new Event("input")); })()`);
await ev(`window.__GLOBE_TEST.select(window.__GLOBE_TEST.byId.get("CK"))`); await wait(1200); console.log("Cook Islands card:", await ev(`document.querySelector("#card .sub").textContent`));
await ev(`(() => { const G = window.__GLOBE_TEST; G.S.anim = null; G.S.zoom = 6; G.S.rot = [-72.64, -10.565]; G.render(); })()`);
{ const [x, y] = await pos(72.64, 10.565); await mouse("mouseMoved", x, y); await wait(120); await mouse("mousePressed", x, y); await mouse("mouseReleased", x, y); await wait(1300); }
console.log("click Kavaratti (Lakshadweep) ->", await ev(`document.querySelector("#card h2").textContent`));
await ev(`(() => { const G = window.__GLOBE_TEST; G.S.anim = null; G.S.zoom = 6; G.S.rot = [-77, -34.5]; G.render(); })()`); await wait(200); await shot("8-kashmir-zoom");
await ev(`(() => { const G = window.__GLOBE_TEST; G.S.anim = null; G.S.zoom = 6; G.S.rot = [-35.22, -31.78]; G.render(); })()`);
{ const [x, y] = await pos(35.234, 31.777); await mouse("mouseMoved", x, y); await wait(120); await mouse("mousePressed", x, y); await mouse("mouseReleased", x, y); await wait(1300); }
console.log("click Jerusalem's Old City ->", await ev(`document.querySelector("#card h2").textContent`));
await view(390, 844, true); await send("Page.navigate", { url: "about:blank" }, s); await send("Page.navigate", { url: url + "#in" }, s); await wait(2500); await shot("6-phone");
console.log("phone: hash select ->", await ev(`document.querySelector("#card h2")?.textContent`), "| page wider than screen:", await ev("document.documentElement.scrollWidth > innerWidth"));
await ev(`window.scrollTo(0, 600)`); await wait(300); await shot("7-phone-lower");
console.log("problems:", logs.length ? logs : "none"); send("Browser.close"); setTimeout(() => process.exit(0), 400);
