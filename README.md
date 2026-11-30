# OSINT Globe

Turn the globe, pick a country, and open a checked list of its public records, open data and research sources.

**Open it:** [ghongha007.github.io/osint-globe](https://ghongha007.github.io/osint-globe/)

![The OSINT Globe: a dark globe with the countries that have a source list in teal, a search box and the list of countries](docs/screenshot.jpg)

- **Countries in teal have a list.** Click one to see what the list covers; click it again, or press the button, to open it.
- **Any other country:** one click starts a request for a list, or tells you how to build one.
- Search by name, turn the globe with the arrow keys, or use it on a phone.
- Link straight to a country by adding its two-letter code: [`#in`](https://ghongha007.github.io/osint-globe/#in) for India, `#us`, `#gb` and so on.
- The page loads only its own files: no trackers, no fonts or scripts from other servers.

## Lists so far

<!-- lists:start -->
| Country | Sources | Last full check | List |
|---|---|---|---|
| China | 170 | 2026-11-19 | [china-osint](https://github.com/Ghongha007/china-osint) |
| India | 179 | 2026-11-16 | [india-osint](https://github.com/Ghongha007/india-osint) |
| Iran | 174 | 2026-11-29 | [iran-osint](https://github.com/Ghongha007/iran-osint) |
| Japan | 179 | 2026-11-30 | [japan-osint](https://github.com/Ghongha007/japan-osint) |
| North Korea | 173 | 2026-11-29 | [north-korea-osint](https://github.com/Ghongha007/north-korea-osint) |
| Pakistan | 179 | 2026-11-30 | [pakistan-osint](https://github.com/Ghongha007/pakistan-osint) |
| Russia | 167 | 2026-11-19 | [russia-osint](https://github.com/Ghongha007/russia-osint) |
| Ukraine | 170 | 2026-11-23 | [ukraine-osint](https://github.com/Ghongha007/ukraine-osint) |
| United Kingdom | 186 | 2026-11-23 | [uk-osint](https://github.com/Ghongha007/uk-osint) |
| United States | 180 | 2026-11-22 | [usa-osint](https://github.com/Ghongha007/usa-osint) |
<!-- lists:end -->

## Suggest or add a country

- **Ask for one:** click the country on the globe, or open a [country request](https://github.com/Ghongha007/osint-globe/issues/new?template=country-request.yml). If it has already been asked for, add a 👍 to that request.
- **Build one:** [How a list is built](docs/how-a-list-is-built.md) describes the format and the rules every list follows.
- **Put a finished list on the globe:** add one object to `data/lists.json` and run `python3 tools/sync_lists.py`:

  ```json
  {"iso": "KE", "name": "Kenya", "repo": "https://github.com/you/kenya-osint"}
  ```

  `iso` is the country's two-letter ISO 3166-1 code and `name` must match the name on the map; `node --test tests/` checks both.

## Boundaries

A world map has to choose how to draw disputed places. This one follows two rules.

1. **India is shown with its national boundary, following the Survey of India's depiction.** That includes all of Jammu and Kashmir and Ladakh, with Aksai Chin and the Shaksgam valley, Arunachal Pradesh, Lakshadweep and the Andaman and Nicobar Islands. The line is simplified for a globe, and no piece of 10 square km or more is moved by that.
2. **Elsewhere the map follows United Nations recognition:** the 193 member states and the two observer states, the Holy See and Palestine.
   - Crimea is drawn within Ukraine (General Assembly resolution 68/262).
   - The Golan Heights are drawn within Syria (Security Council resolution 497 declared Israel's 1981 annexation null and void).
   - East Jerusalem is drawn within Palestine (Security Council resolution 2334 speaks of "the Palestinian territory occupied since 1967, including East Jerusalem").
   - Kosovo is drawn within Serbia: it is not a UN member, and Security Council resolution 1244 remains in force.
   - Northern Cyprus is drawn within Cyprus (Security Council resolutions 541 and 550).
   - Somaliland is drawn within Somalia.
   - Western Sahara is its own area: the UN lists it as a Non-Self-Governing Territory.
   - The Chagos Archipelago is drawn with Mauritius (General Assembly resolution 73/295).
   - The Abyei Area, between Sudan and South Sudan, and the Southern Patagonian Ice Field, between Argentina and Chile, have no settled line. They are drawn as areas of their own and cannot be selected.
   - One exception to this rule: Taiwan is shown as a separate country. It is not a UN member.
   - Hong Kong and Macao are drawn with China, and the China list covers them.

Dependent territories such as Greenland, Puerto Rico and the Falkland Islands (Malvinas) are separate areas, described as linked to the state that administers them. The Cook Islands and Niue are described as self-governing in free association with New Zealand.

The shapes come from [Natural Earth](https://www.naturalearthdata.com/) (public domain), version 5.1.2: its "India point of view" country boundaries at 1:10 million, simplified, with the changes listed above. Smaller disputed areas follow that dataset: for example, Hala'ib is drawn with Egypt, the Ilemi Triangle with Kenya and Mayotte with France. `build/build_map.sh` rebuilds the map, `build/check_india.sh` measures what simplifying moved along India's boundary, and the tests check about 60 places against the two rules.

For the places under rule 2, showing a boundary or a name is not an endorsement of any claim. If something is drawn wrongly by these rules, please open an issue.

## Run it yourself

It is a static page. Serve the folder with any web server, for example `python3 -m http.server`, and open <http://localhost:8000>.

```
node --test tests/          # the map's boundaries and the list index
cd build && npm install && ./fetch_source.sh && ./build_map.sh    # rebuild data/world.json from Natural Earth
```

## Licence

Code: MIT. Map data: Natural Earth, public domain. Libraries in `vendor/` (d3-array, d3-geo, topojson-client): ISC; d3-geo also includes MIT-licensed code from GeographicLib. Their licence texts are in `vendor/`. Font: Inter, SIL Open Font License 1.1. Each country list has its own licence, stated in its repo.

Made by [OSINT JOURNO](https://github.com/OSINT-JOURNO).
