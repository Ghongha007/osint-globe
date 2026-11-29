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

1. **India is shown with its national boundary, as on the Survey of India's maps.** That includes all of Jammu and Kashmir and Ladakh, with Aksai Chin and the Shaksgam valley, and Arunachal Pradesh.
2. **Elsewhere the map follows United Nations recognition:** the 193 member states and the two observer states, the Holy See and Palestine.
   - Crimea is part of Ukraine (General Assembly resolution 68/262).
   - The Golan Heights are part of Syria (Security Council resolution 497).
   - Kosovo is drawn within Serbia: it is not a UN member, and Security Council resolution 1244 remains in force.
   - Northern Cyprus is drawn within Cyprus (Security Council resolutions 541 and 550).
   - Somaliland is drawn within Somalia.
   - Western Sahara is its own area: the UN lists it as a Non-Self-Governing Territory.
   - Taiwan is a separate area you can select, named "Taiwan". It is not a UN member, and the name says nothing about its status. Hong Kong and Macao are drawn with China, and the China list covers them.

Dependent territories such as Greenland, Puerto Rico and the Falkland Islands (Malvinas) are separate areas, described as linked to the state that administers them.

The shapes come from [Natural Earth](https://www.naturalearthdata.com/) (public domain), version 5.1.2: its "India point of view" country boundaries at 1:10 million, simplified, with Western Sahara split from Morocco. Smaller disputed areas follow that dataset. `build/build_map.sh` rebuilds the map, and the tests check about 30 places against the two rules.

Showing a boundary or a name here is not an endorsement of any claim. If something is drawn wrongly by these rules, please open an issue.

## Run it yourself

It is a static page. Serve the folder with any web server, for example `python3 -m http.server`, and open <http://localhost:8000>.

```
node --test tests/          # the map's boundaries and the list index
cd build && npm install && ./fetch_source.sh && ./build_map.sh    # rebuild data/world.json from Natural Earth
```

## Licence

Code: MIT. Map data: Natural Earth, public domain. Libraries in `vendor/` (d3-array, d3-geo, topojson-client): ISC. Font: Inter, SIL Open Font License 1.1. Each country list has its own licence, stated in its repo.

Made by [OSINT JOURNO](https://github.com/OSINT-JOURNO).
