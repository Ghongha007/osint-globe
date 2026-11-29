// node --test tests/   Checks the map's boundaries and the list index, without a browser.
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, ".."), box = {}; box.globalThis = box; box.self = box; vm.createContext(box);
for (const f of ["d3-array.min.js", "d3-geo.min.js", "topojson-client.min.js"]) vm.runInContext(fs.readFileSync(path.join(root, "vendor", f), "utf8"), box);
const d3 = box.d3, topojson = box.topojson;
const world = JSON.parse(fs.readFileSync(path.join(root, "data", "world.json"), "utf8"));
const lists = JSON.parse(fs.readFileSync(path.join(root, "data", "lists.json"), "utf8")).lists;
const F = topojson.feature(world, world.objects.world).features, byId = new Map(F.map((f) => [f.id, f]));
const at = (lon, lat) => F.filter((f) => d3.geoContains(f, [lon, lat])).map((f) => f.id).join(",");

test("every area has an id, a name and a kind; ids are unique", () => {
  assert.strictEqual(byId.size, F.length);
  for (const f of F) { assert.ok(f.id && f.properties.name, JSON.stringify(f.properties)); assert.ok(["country", "territory", "none"].includes(f.properties.kind)); }
  assert.strictEqual(F.filter((f) => f.properties.kind === "country").length, 196);   // 193 UN members, 2 observer states, Taiwan
});

test("shapes are wound the right way (no area covers more than half the globe)", () => {
  for (const f of F) assert.ok(d3.geoArea(f) < 2 * Math.PI, f.properties.name);
});

test("India is shown with its national boundary", () => {
  for (const [name, lon, lat] of [["Srinagar", 74.8, 34.08], ["Muzaffarabad", 73.47, 34.37], ["Gilgit", 74.31, 35.92], ["Skardu", 75.63, 35.3],
    ["Aksai Chin", 79.5, 35.2], ["Shaksgam valley", 76.4, 36.05], ["Siachen", 77.1, 35.4], ["Itanagar", 93.6, 27.1], ["Leh", 77.58, 34.16], ["Port Blair", 92.73, 11.62]])
    assert.strictEqual(at(lon, lat), "IN", name);
  assert.strictEqual(at(73.05, 33.69), "PK", "Islamabad"); assert.strictEqual(at(91.1, 29.65), "CN", "Lhasa");
});

test("India keeps its islands, and its land boundary stays where the source puts it", () => {
  const india = byId.get("IN"), near = (lon, lat) => india.geometry.coordinates.some((poly) => d3.geoDistance(d3.geoCentroid({ type: "Polygon", coordinates: poly }), [lon, lat]) * 6371 < 12);
  assert.ok(india.geometry.coordinates.length >= 30, "India has lost island pieces: " + india.geometry.coordinates.length);
  for (const [name, lon, lat] of [["Kavaratti, Lakshadweep", 72.64, 10.565], ["Car Nicobar", 92.78, 9.17], ["Indira Point", 93.83, 6.76], ["Kalapani", 80.9, 30.25], ["Bara Hoti", 79.97, 30.83]])
    assert.strictEqual(at(lon, lat), "IN", name);
  assert.ok(near(73.05, 8.28), "Minicoy");
  // places where a coarser map once handed strips of 30 to 130 square km to a neighbour
  for (const [lon, lat] of [[96.31, 29.23], [92.71, 28.13], [79.42, 33.2], [78.43, 32.4], [79.8, 34.59], [80.19, 30.72], [95.6, 29.23], [73.77, 35.25], [74.4, 32.78], [73.31, 35.62], [74.14, 36.88], [97.31, 27.97]])
    assert.strictEqual(at(lon, lat), "IN", `${lon}, ${lat}`);
});

test("islands, enclaves and gaps", () => {
  const want = [["Melilla", -2.94, 35.29, "ES"], ["Ceuta", -5.32, 35.89, "ES"], ["Hong Kong Island", 114.17, 22.26, "CN"], ["Macao", 113.55, 22.16, "CN"], ["Penghu", 119.58, 23.57, "TW"],
    ["Diego Garcia, Chagos", 72.42, -7.31, "MU"], ["Abyei", 28.6, 9.6, "X-ABY"], ["Southern Patagonian Ice Field", -73.3, -49.3, "X-SPI"], ["Abu Musa", 55.03, 25.87, "IR"],
    ["West Jerusalem", 35.205, 31.777, "IL"], ["East Jerusalem, Old City", 35.234, 31.777, "PS"], ["Tel Aviv", 34.78, 32.08, "IL"]];
  for (const [name, lon, lat, id] of want) assert.strictEqual(at(lon, lat), id, name);
  for (const id of ["X-ABY", "X-SPI"]) assert.strictEqual(byId.get(id).properties.kind, "none");
  assert.ok(!byId.has("IO"), "the Chagos Archipelago is drawn with Mauritius");
  for (const [id, n] of [["KI", 20], ["TW", 5], ["JP", 10]]) assert.ok(byId.get(id).geometry.coordinates.length >= n, `${id} has lost islands`);
});

test("elsewhere the map follows UN recognition", () => {
  const want = [["Simferopol, Crimea", 34.1, 44.95, "UA"], ["Donetsk", 37.8, 48.0, "UA"], ["Golan Heights", 35.8, 33.0, "SY"], ["Pristina", 21.17, 42.66, "RS"],
    ["Kyrenia", 33.32, 35.3, "CY"], ["Hargeisa", 44.06, 9.56, "SO"], ["Laayoune", -13.2, 27.15, "EH"], ["Tifariti", -10.6, 26.15, "EH"], ["Rabat", -6.84, 34.02, "MA"],
    ["Ramallah", 35.2, 31.9, "PS"], ["Gaza", 34.4, 31.45, "PS"], ["Taipei", 121.5, 25.03, "TW"], ["Hong Kong", 114.15, 22.4, "CN"], ["Tskhinvali", 43.97, 42.23, "GE"],
    ["Tiraspol", 29.6, 46.84, "MD"], ["Stepanakert", 46.75, 39.82, "AZ"], ["Moscow", 37.6, 55.75, "RU"], ["Nuuk", -51.7, 64.2, "GL"]];
  for (const [name, lon, lat, id] of want) assert.strictEqual(at(lon, lat), id, name);
});

test("every list points at an area on the map and at a GitHub repo", () => {
  for (const l of lists) {
    assert.ok(byId.has(l.iso), `${l.name}: no area with id ${l.iso}`);
    assert.strictEqual(byId.get(l.iso).properties.name, l.name, `${l.iso}: name differs from the map's`);
    assert.match(l.repo, /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/);
  }
  assert.strictEqual(new Set(lists.map((l) => l.iso)).size, lists.length);
});
