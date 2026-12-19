import json, os, time, urllib.request, urllib.parse
from shapely.geometry import Polygon, MultiPolygon, Point, shape, mapping
from shapely.ops import polygonize, unary_union, transform
import pyproj

os.makedirs("mapping/data/fokus", exist_ok=True)

with open("mapping/manifest.json", "r", encoding="utf-8") as f:
    manifest = json.load(f)

OVERPASS_URLS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
]

def query_overpass(query):
    data = urllib.parse.urlencode({"data": query}).encode("utf-8")
    for url in OVERPASS_URLS:
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": "MayoraHomeGIS/1.0"})
            with urllib.request.urlopen(req, timeout=120) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as e:
            print(f"Gagal dari {url}: {e}, mencoba mirror...")
            time.sleep(3)
    raise RuntimeError("Semua server Overpass gagal merespons.")

def ways_to_geom(members):
    lines = []
    for m in members:
        if m.get("type") == "way" and "geometry" in m:
            coords = [(pt["lon"], pt["lat"]) for pt in m["geometry"]]
            if len(coords) >= 2:
                lines.append(coords)
    if not lines:
        return None
    polys = list(polygonize(lines))
    if not polys:
        return None
    geom = unary_union(polys)
    return geom.simplify(0.0002, preserve_topology=True)

def elements_to_geojson(elements, level_label):
    features = []
    for el in elements:
        if el.get("type") != "relation":
            continue
        geom = ways_to_geom(el.get("members", []))
        if geom is None or geom.is_empty:
            continue
        tags = el.get("tags", {})
        features.append({
            "type": "Feature",
            "properties": {
                "osm_id": el.get("id"),
                "nama": tags.get("name", f"{level_label}_{el.get('id')}"),
                "admin_level": tags.get("admin_level", "")
            },
            "geometry": mapping(geom)
        })
    return {"type": "FeatureCollection", "features": features}

# 1. Tarik Batas Kabupaten Kebumen & Banjarnegara (admin_level=5 di Indonesia)
print("Mengunduh batas Kabupaten Kebumen & Banjarnegara dari OSM...")
q_kab = """
[out:json][timeout:90];
area["name"="Jawa Tengah"]["admin_level"="4"]->.jateng;
(
  relation["boundary"="administrative"]["admin_level"="5"]["name"~"Kebumen|Banjarnegara",i](area.jateng);
);
out geom;
"""
kab_gj = elements_to_geojson(query_overpass(q_kab).get("elements", []), "Kabupaten")
with open("mapping/data/kab_kebumen_banjar.geojson", "w", encoding="utf-8") as f:
    json.dump(kab_gj, f, separators=(",", ":"))
print(f"Tersimpan {len(kab_gj['features'])} Kabupaten.")
time.sleep(2)

# 2. Tarik Batas Seluruh Kecamatan di Kebumen & Banjarnegara (admin_level=6)
print("Mengunduh batas Kecamatan Kebumen & Banjarnegara...")
q_kec = """
[out:json][timeout:90];
area["name"="Jawa Tengah"]["admin_level"="4"]->.jateng;
(
  relation["boundary"="administrative"]["admin_level"="5"]["name"~"Kebumen|Banjarnegara",i](area.jateng);
);
map_to_area->.kab;
(
  relation["boundary"="administrative"]["admin_level"="6"](area.kab);
);
out geom;
"""
kec_gj = elements_to_geojson(query_overpass(q_kec).get("elements", []), "Kecamatan")
with open("mapping/data/kec_kebumen_banjar.geojson", "w", encoding="utf-8") as f:
    json.dump(kec_gj, f, separators=(",", ":"))
print(f"Tersimpan {len(kec_gj['features'])} Kecamatan.")
time.sleep(2)

# Proyeksi meter untuk hitung luas desa (km2)
proj_to_m = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:32749", always_xy=True).transform

# 3. Proses Kecamatan Fokus yang Aktif
for item in manifest["wilayah"]:
    if not item.get("aktif"):
        continue
    kec_nama = item["kecamatan"]
    kab_nama = item["kabupaten"]
    folder_out = f"mapping/data/fokus/{item['kode']}_{kec_nama.lower()}"
    os.makedirs(folder_out, exist_ok=True)
    print(f"Memproses Kec. {kec_nama} ({kab_nama})...")

    # Tarik batas desa/kelurahan (admin_level=7) di dalam kecamatan fokus
    q_desa = f"""
    [out:json][timeout:90];
    area["name"~"{kab_nama}",i]["admin_level"="5"]->.kab;
    area["name"~"{kec_nama}",i]["admin_level"="6"](area.kab)->.kec;
    (
      relation["boundary"="administrative"]["admin_level"="7"](area.kec);
    );
    out geom;
    """
    desa_gj = elements_to_geojson(query_overpass(q_desa).get("elements", []), "Desa")
    with open(f"{folder_out}/desa.geojson", "w", encoding="utf-8") as f:
        json.dump(desa_gj, f, separators=(",", ":"))
    print(f"  -> {len(desa_gj['features'])} desa ditemukan.")
    time.sleep(2)

    # Tarik koordinat gedung di dalam kecamatan fokus
    q_gedung = f"""
    [out:json][timeout:90];
    area["name"~"{kab_nama}",i]["admin_level"="5"]->.kab;
    area["name"~"{kec_nama}",i]["admin_level"="6"](area.kab)->.kec;
    (
      way["building"](area.kec);
    );
    out center;
    """
    osm_gedung = query_overpass(q_gedung).get("elements", [])
    all_pts = [Point(el["center"]["lon"], el["center"]["lat"]) for el in osm_gedung if "center" in el]
    print(f"  -> {len(all_pts)} titik gedung ditarik.")

    hasil_gedung = {}
    for feat in desa_gj["features"]:
        nama_desa = feat["properties"]["nama"]
        poly = shape(feat["geometry"])
        luas_km2 = round(transform(proj_to_m, poly).area / 1_000_000, 2)
        coords = [[round(pt.y, 6), round(pt.x, 6)] for pt in all_pts if poly.contains(pt)]
        hasil_gedung[nama_desa] = {
            "luas_km2": luas_km2,
            "total_gedung": len(coords),
            "gedung": coords
        }

    with open(f"{folder_out}/gedung.json", "w", encoding="utf-8") as f:
        json.dump(hasil_gedung, f, separators=(",", ":"))
    time.sleep(2)

print("Selesai membangun seluruh data GIS!")
