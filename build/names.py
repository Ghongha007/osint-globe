"""Names and codes for every area on the globe, from Natural Earth's attribute table (src/ind.csv) plus the few
changes build_map.sh makes. Writes src/names.csv (joined into the map by ADM0_A3)."""
import csv
R = list(csv.DictReader(open("src/ind.csv", encoding="utf-8")))
MERGED = {"HKG": "CHN", "MAC": "CHN", "ESB": "CYP", "WSB": "CYP", "USG": "CUB", "IOT": "MUS"}   # drawn as part of these
NAME = {"United States of America": "United States", "Republic of Serbia": "Serbia", "United Republic of Tanzania": "Tanzania",
        "The Bahamas": "Bahamas", "Ivory Coast": "Côte d'Ivoire", "East Timor": "Timor-Leste", "eSwatini": "Eswatini",
        "Falkland Islands": "Falkland Islands (Malvinas)", "Vatican": "Holy See (Vatican City)", "Turkey": "Türkiye", "Federated States of Micronesia": "Micronesia",
        "São Tomé and Principe": "São Tomé and Príncipe", "Macedonia": "North Macedonia", "Czech Republic": "Czechia",
        "Cape Verde": "Cabo Verde", "Swaziland": "Eswatini", "Republic of Congo": "Republic of the Congo",
        "Aland": "Åland", "Saint Barthelemy": "Saint Barthélemy",
        "South Georgia and the Islands": "South Georgia and the South Sandwich Islands",
        "Saint Helena": "Saint Helena, Ascension and Tristan da Cunha",
        "Indian Ocean Territories": "Christmas Island and Cocos (Keeling) Islands"}
# Palestine is a UN observer state; Natural Earth files it under Israel with an "indeterminate" type
AS_COUNTRY = {"PSX"}
NO_CLICK = {"ATA", "PGA", "SCR", "BRI", "BRT", "SPI"}                                     # Antarctica and unclaimed or indeterminate specks
out, seen = [], set()
for r in R:
    a3 = r["ADM0_A3"]
    if a3 in MERGED: continue
    iso = r["ISO_A2_EH"] if r["ISO_A2_EH"] not in ("-99", "") else "X-" + a3
    if iso in seen: iso = "X-" + a3                       # territories that share their sovereign's code keep their own id
    seen.add(iso)
    name = NAME.get(r["ADMIN"], r["ADMIN"])
    sov = NAME.get(r["SOVEREIGNT"], r["SOVEREIGNT"])
    kind = "none" if a3 in NO_CLICK else "country" if r["TYPE"] in ("Sovereign country", "Sovereignty") or sov == name or a3 in AS_COUNTRY else "territory"
    out.append({"ADM0_A3": a3, "id": iso, "name": name, "of": "" if kind != "territory" or sov == name else sov, "kind": kind})
out.append({"ADM0_A3": "ESH", "id": "EH", "name": "Western Sahara", "of": "", "kind": "territory"})
# two areas the base map leaves as gaps; their status is unsettled, so they belong to no country here
out.append({"ADM0_A3": "ABY", "id": "X-ABY", "name": "Abyei Area", "of": "", "kind": "none"})
out.append({"ADM0_A3": "SPI", "id": "X-SPI", "name": "Southern Patagonian Ice Field", "of": "", "kind": "none"})
ids = [o["id"] for o in out]; assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
with open("src/names.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["ADM0_A3", "id", "name", "of", "kind"]); w.writeheader(); w.writerows(out)
import collections; print(len(out), "areas:", dict(collections.Counter(o["kind"] for o in out)))
print("territories:", ", ".join(f"{o['name']} ({o['of']})" if o["of"] else o["name"] for o in out if o["kind"] == "territory"))
print("custom ids:", [o["id"] + " " + o["name"] for o in out if o["id"].startswith("X-")])
