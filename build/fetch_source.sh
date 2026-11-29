#!/bin/bash
# Downloads the Natural Earth 1:10m source files (v5.1.2, public domain) that build_map.sh needs, into build/src/.
set -e
cd "$(dirname "$0")"; mkdir -p src
B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/10m_cultural
for n in ne_10m_admin_0_countries_ind ne_10m_admin_0_disputed_areas; do
  for e in shp shx dbf prj; do curl -sfL -m 180 -o "src/$n.$e" "$B/$n.$e"; done
  echo -n "UTF-8" > "src/$n.cpg"        # the India file ships without one
done
ls -la src
