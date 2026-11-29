#!/bin/bash
# Builds data/world.json (TopoJSON) from Natural Earth 1:10m (public domain), v5.1.2.
#   Base: ne_10m_admin_0_countries_ind, the world as India officially depicts it. That gives India's national
#   boundary (all of Jammu and Kashmir and Ladakh, including Aksai Chin and the Shaksgam valley) and, elsewhere,
#   matches UN recognition: Crimea in Ukraine, the Golan in Syria, Kosovo within Serbia, Northern Cyprus within Cyprus,
#   Somaliland within Somalia; Palestine is a separate area, and so is Taiwan (the owner's choice; see README).
#   Changes: Western Sahara is split from Morocco (the UN lists it as a non-self-governing territory); the Chagos
#   Archipelago joins Mauritius (General Assembly resolution 73/295); East Jerusalem joins Palestine (Security
#   Council resolution 2334); the Abyei Area and the Southern Patagonian Ice Field, which the base leaves as gaps,
#   are added as areas that belong to no country here.
#   For drawing only: Hong Kong and Macao join China, the UK base areas join Cyprus, Guantanamo Bay joins Cuba.
#   Simplifying: every island and enclave is kept (each piece is simplified on its own). India, Israel and
#   Palestine keep far more of their points than the rest, so that those lines stay where the source puts them.
#   Tiny islets elsewhere are dropped to keep the globe fast (pick_pieces.py says which stay).
#   ./check_india.sh measures what simplifying moved.
# Usage: cd build && npm install && ./build_map.sh [percent-for-the-world] [percent-for-those-three]
set -e
cd "$(dirname "$0")"
PCT=${1:-7}
IND=${2:-50}
[ -s src/ne_10m_admin_0_countries_ind.cpg ] && grep -q UTF src/ne_10m_admin_0_countries_ind.cpg || echo -n "UTF-8" > src/ne_10m_admin_0_countries_ind.cpg
npx mapshaper src/ne_10m_admin_0_countries_ind.shp -filter-fields ADMIN,ADM0_A3,ISO_A2_EH,SOVEREIGNT,TYPE -o format=csv src/ind.csv
python3 names.py
npx mapshaper \
  -i src/ne_10m_admin_0_countries_ind.shp name=c -filter-fields ADM0_A3 \
  -i src/ne_10m_admin_0_disputed_areas.shp name=d \
     -filter '["W. Sahara","Abyei","Southern Patagonian Ice Field","East Jerusalem"].indexOf(BRK_NAME) >= 0' \
     -each 'ADM0_A3 = ({"W. Sahara":"ESH","Abyei":"ABY","East Jerusalem":"PSX"})[BRK_NAME] || "SPI"' -filter-fields ADM0_A3 \
  -erase target=c source=d \
  -merge-layers target=c,d name=world force \
  -each 'ADM0_A3 = ({HKG:"CHN",MAC:"CHN",ESB:"CYP",WSB:"CYP",USG:"CUB",IOT:"MUS"})[ADM0_A3] || ADM0_A3' \
  -dissolve2 ADM0_A3 \
  -explode \
  -simplify variable percentage="'IND,ISR,PSX'.indexOf(ADM0_A3) >= 0 ? ${IND}/100 : ${PCT}/100" weighted keep-shapes \
  -each 'pid=this.id, km2=+(this.area/1e6).toFixed(2), cx=+this.centroidX.toFixed(3), cy=+this.centroidY.toFixed(3)' \
  -o src/_pieces.json \
  -o format=csv src/_pieces.csv
python3 pick_pieces.py
npx mapshaper -i src/_pieces.json name=world \
  -join src/_pieces.csv keys=pid,pid fields=keep field-types=pid:number,keep:number \
  -filter 'keep === 1' \
  -dissolve2 ADM0_A3 \
  -clean \
  -join src/names.csv keys=ADM0_A3,ADM0_A3 fields=id,name,of,kind \
  -filter-fields id,name,of,kind \
  -o format=topojson quantization=1e5 id-field=id ../data/world.json
ls -la ../data/world.json
