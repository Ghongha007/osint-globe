#!/bin/bash
# Compares India in data/world.json with India in the source: lists every piece of 10 km2 or more that the
# simplified map gives away (lost) or takes (gained). Usage: ./check_india.sh [km2]
cd "$(dirname "$0")"
npx mapshaper -i src/ne_10m_admin_0_countries_ind.shp -filter 'ADM0_A3=="IND"' -o src/_ind_src.geojson 2>/dev/null
npx mapshaper -i ../data/world.json -filter 'name=="India"' -o src/_ind_out.geojson 2>/dev/null
for d in lost gained; do
  rm -f src/_$d.csv; echo km2,lon,lat > src/_$d.csv
  [ $d = lost ] && a=src/_ind_src.geojson b=src/_ind_out.geojson || a=src/_ind_out.geojson b=src/_ind_src.geojson
  npx mapshaper -i $a -erase source=$b -explode -each 'km2=Math.round(this.area/1e6), lon=+this.centroidX.toFixed(2), lat=+this.centroidY.toFixed(2)' \
    -filter "km2 >= ${1:-10}" -sort km2 descending -filter-fields km2,lon,lat -o format=csv src/_$d.csv 2>/dev/null
  echo "$d: $(($(wc -l < src/_$d.csv) - 1)) pieces of ${1:-10} km2 or more; largest: $(sed -n 2,4p src/_$d.csv | tr '\n' ' ')"
done
