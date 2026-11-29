#!/bin/bash
# Builds data/world.json (TopoJSON) from Natural Earth 1:10m (public domain), v5.1.2.
#   Base: ne_10m_admin_0_countries_ind, the world as India officially depicts it. That gives India's national
#   boundary (all of Jammu and Kashmir and Ladakh, including Aksai Chin and the Shaksgam valley) and, elsewhere,
#   matches UN recognition: Crimea in Ukraine, the Golan in Syria, Kosovo within Serbia, Northern Cyprus within Cyprus,
#   Somaliland within Somalia; Palestine and Taiwan are separate areas.
#   One change: Western Sahara is split from Morocco (the UN lists it as a non-self-governing territory).
#   For drawing only: Hong Kong and Macao join China, the UK base areas join Cyprus, Guantanamo Bay joins Cuba.
# Usage: cd build && npm install && ./build_map.sh [simplify-percent]
set -e
cd "$(dirname "$0")"
PCT=${1:-7}
[ -s src/ne_10m_admin_0_countries_ind.cpg ] && grep -q UTF src/ne_10m_admin_0_countries_ind.cpg || echo -n "UTF-8" > src/ne_10m_admin_0_countries_ind.cpg
npx mapshaper src/ne_10m_admin_0_countries_ind.shp -filter-fields ADMIN,ADM0_A3,ISO_A2_EH,SOVEREIGNT,TYPE -o format=csv src/ind.csv
python3 names.py
npx mapshaper \
  -i src/ne_10m_admin_0_countries_ind.shp name=c -filter-fields ADM0_A3 \
  -i src/ne_10m_admin_0_disputed_areas.shp name=ws -filter 'BRK_NAME=="W. Sahara"' -each 'ADM0_A3="ESH"' -filter-fields ADM0_A3 \
  -erase target=c source=ws \
  -merge-layers target=c,ws name=world force \
  -each 'ADM0_A3 = ({HKG:"CHN",MAC:"CHN",ESB:"CYP",WSB:"CYP",USG:"CUB"})[ADM0_A3] || ADM0_A3' \
  -dissolve2 ADM0_A3 \
  -simplify ${PCT}% weighted keep-shapes \
  -clean \
  -join src/names.csv keys=ADM0_A3,ADM0_A3 fields=id,name,of,kind \
  -filter-fields id,name,of,kind \
  -o format=topojson quantization=1e5 id-field=id ../data/world.json
ls -la ../data/world.json
