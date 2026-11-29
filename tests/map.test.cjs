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
