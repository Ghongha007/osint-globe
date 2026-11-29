#!/usr/bin/env python3
"""Refreshes data/lists.json from the country list repos checked out next to this one.

data/lists.json is the index the globe reads: one object per country list. To add a country by hand, add
{"iso": "KE", "name": "Kenya", "repo": "https://github.com/<owner>/kenya-osint"} and run this script; if the repo
is checked out beside this one (../kenya-osint), the number of sources, the last check date and the topics are
filled in from it. It also rewrites the plain list of links inside index.html (for readers without JavaScript) and the table in
README.md.
Usage: python3 tools/sync_lists.py"""
import json, os, re
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(H, "data", "lists.json")
D = json.load(open(P, encoding="utf-8"))
for L in D["lists"]:
    folder = os.path.join(H, "..", L["repo"].rstrip("/").split("/")[-1])
    e = os.path.join(folder, "research", "entries.json")
    if os.path.exists(e):
        E = json.load(open(e, encoding="utf-8"))
        L["sources"] = len(E); L["checked"] = max(x.get("checked", "") for x in E)
        cats = [c.strip() for c in open(os.path.join(folder, "categories.txt"), encoding="utf-8") if c.strip()]
        L["topics"] = cats[:6]
D["lists"].sort(key=lambda L: L["name"])
D["updated"] = max(L.get("checked", "") for L in D["lists"])
json.dump(D, open(P, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
I = os.path.join(H, "index.html")
if os.path.exists(I):
    s = open(I, encoding="utf-8").read()
    items = "\n".join(f'        <li><a href="{L["repo"]}">{L["name"]}</a></li>' for L in D["lists"])
    s2 = re.sub(r"(<!-- lists:start -->).*?(<!-- lists:end -->)", lambda m: m.group(1) + "\n" + items + "\n        " + m.group(2), s, flags=re.S)
    if s2 != s: open(I, "w", encoding="utf-8").write(s2)
R = os.path.join(H, "README.md")
if os.path.exists(R):
    s = open(R, encoding="utf-8").read()
    rows = ["| Country | Sources | Last full check | List |", "|---|---|---|---|"]
    rows += [f'| {L["name"]} | {L.get("sources", "")} | {L.get("checked", "")} | [{L["repo"].split("/")[-1]}]({L["repo"]}) |' for L in D["lists"]]
    s2 = re.sub(r"(<!-- lists:start -->).*?(<!-- lists:end -->)", lambda m: m.group(1) + "\n" + "\n".join(rows) + "\n" + m.group(2), s, flags=re.S)
    if s2 != s: open(R, "w", encoding="utf-8").write(s2)
print(len(D["lists"]), "lists,", sum(L.get("sources", 0) for L in D["lists"]), "sources; updated", D["updated"])
