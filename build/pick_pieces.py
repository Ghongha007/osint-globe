"""Chooses which island pieces stay on the globe (reads and writes src/_pieces.csv, from build_map.sh).

Thousands of tiny islets make the globe slow to draw. This keeps: every piece of India; every piece of small countries
and territories (under 30,000 square km in all) keep every island of 2 square km or more; the largest piece of every area;
any piece of MIN square km or more; and pieces near the places listed in KEEP, which matter politically or for the tests."""
import csv, math
KEEP = {  # name: (lon, lat)
    "Ceuta": (-5.32, 35.89), "Melilla": (-2.94, 35.29), "Abu Musa": (55.03, 25.87), "Greater Tunb": (55.30, 26.26),
    "Dokdo": (131.87, 37.24), "Senkaku": (123.47, 25.74), "Kinmen": (118.37, 24.45), "Matsu": (119.95, 26.16),
    "Diego Garcia": (72.42, -7.31), "Hong Kong Island": (114.17, 22.26), "Macao": (113.55, 22.16), "Penghu": (119.58, 23.57),
    "Zanzibar": (39.3, -6.1), "Socotra": (53.9, 12.5), "Bioko": (8.75, 3.5), "Jeju": (126.55, 33.38), "Hainan": (109.8, 19.2), "Tiran": (34.56, 27.95), "Hans Island": (-66.45, 80.83), "Perejil": (-5.42, 35.91),
}
MIN = 400
R = list(csv.DictReader(open("src/_pieces.csv", encoding="utf-8")))
total, largest = {}, {}
for r in R:
    a, k = float(r["km2"]), r["ADM0_A3"]
    total[k] = total.get(k, 0) + a
    if a > largest.get(k, (-1, None))[0]: largest[k] = (a, r["pid"])
near = lambda r, p: math.hypot((float(r["cx"]) - p[0]) * math.cos(math.radians(p[1])), float(r["cy"]) - p[1]) * 111 < 15
for r in R:
    a, k = float(r["km2"]), r["ADM0_A3"]
    r["keep"] = int(k == "IND" or (total[k] < 30000 and a >= 2) or largest[k][1] == r["pid"] or a >= MIN or any(near(r, p) for p in KEEP.values()))
with open("src/_pieces.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(R[0].keys())); w.writeheader(); w.writerows(R)
print(f"pieces kept: {sum(r['keep'] for r in R)} of {len(R)}")
