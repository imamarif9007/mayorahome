import json
import os
import time
import urllib.parse
import urllib.request
import pyproj
from shapely.geometry import Point, mapping, shape
from shapely.ops import polygonize, transform, unary_union

BASE_DATA_DIR = "mapping/data"
FOKUS_DIR = os.path.join(BASE_DATA_DIR, "fokus")
os.makedirs(FOKUS_DIR, exist_ok=True)

with open("mapping/manifest.json", "r", encoding="utf-8") as f:
    manifest = json.load(f)

OVERPASS_URLS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]

HEADERS = {
    "User-Agent": "MayoraHomeGIS/1.1 (mayorahome.web.id)",
    "Accept": "application/json",
}


def query_overpass(query, retries=2):
    encoded = urllib.parse.urlencode({"data": query}).encode("utf-8")
    last_err = None
    for attempt in range(retries):
        for url in OVERPASS_URLS:
            try:
                req = urllib.request.Request(url, data=encoded, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=150) as resp:
                    raw = resp.read().decode("utf-8", errors="replace")
                    parsed = json.loads(raw)
                    if isinstance(parsed, dict) and "elements" in parsed:
                        return parsed
            except Exception as e:
                last_err = e
                print(f"[WARN] Gagal query ke {url} (attempt {attempt + 1}): {e}")
                time.sleep(3)
        time.sleep(5)
    raise RuntimeError(f"Semua server Overpass gagal: {last_err}")


def ways_to_geom(members):
    lines = []
    for m in members:
        if m.get("type") == "way" and "geometry" in m:
            coords = [(pt["lon"], pt["lat"]) for pt in m["geometry"] if "lon" in pt and "lat" in pt]
            if len(coords) >= 2:
                lines.append(coords)
    if not lines:
        return None
    polys = list(polygonize(lines))
    if not polys:
        return None
    geom = unary_union(polys)
    if geom.is_empty:
        return None
    try:
        geom = geom.simplify(0.00025, preserve_topology=True)
    except Exception:
        pass
    return geom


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
                "admin_level": str(tags.get("admin_level", "")),
            },
            "geometry": mapping(geom),
        })
    return {"type": "FeatureCollection", "features": features}


def write_json(path, payload):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"), ensure_ascii=False)


# 1. Batas Kabupaten Kebumen & Banjarnegara (admin_level=5)
print("1/3 Mengunduh batas Kabupaten Kebumen & Banjarnegara...")
q_kab = """
[out:json][timeout:90];
area["name"="Jawa Tengah"]["admin_level"="4"]->.jateng;
(
  relation["boundary"="administrative"]["admin_level"="5"]["name"~"Kebumen|Banjarnegara",i](area.jateng);
);
out geom;
"""
kab_gj = elements_to_geojson(query_overpass(q_kab).get("elements", []), "Kabupaten")
write_json(os.path.join(BASE_DATA_DIR, "kab_kebumen_banjar.geojson"), kab_gj)
print(f"    -> {len(kab_gj['features'])} fitur kabupaten tersimpan.")
time.sleep(3)

# 2. Batas Kecamatan Kebumen & Banjarnegara (admin_level=6)
print("2/3 Mengunduh batas Kecamatan Kebumen & Banjarnegara...")
q_kec = """
[out:json][timeout:120];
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
write_json(os.path.join(BASE_DATA_DIR, "kec_kebumen_banjar.geojson"), kec_gj)
print(f"    -> {len(kec_gj['features'])} fitur kecamatan tersimpan.")
time.sleep(3)

# Proyeksi meter (UTM Zona 49S - Jawa Tengah)
proj_to_m = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:32749", always_xy=True).transform

# 3. Proses Kecamatan Fokus Aktif
aktif_list = [w for w in manifest.get("wilayah", []) if w.get("aktif")]
print(f"3/3 Memproses {len(aktif_list)} kecamatan aktif...")

for item in aktif_list:
    kode = str(item["kode"]).strip()
    kec_nama = str(item["kecamatan"]).strip()
    kab_nama = str(item["kabupaten"]).strip()
    folder_out = os.path.join(FOKUS_DIR, f"{kode}_{kec_nama.lower()}")
    os.makedirs(folder_out, exist_ok=True)

    print(f"  - Kec. {kec_nama} ({kab_nama})...")
    q_desa = f"""
    [out:json][timeout:120];
    area["name"~"{kab_nama}",i]["admin_level"="5"]->.kab;
    area["name"~"{kec_nama}",i]["admin_level"="6"](area.kab)->.kec;
    (
      relation["boundary"="administrative"]["admin_level"="7"](area.kec);
    );
    out geom;
    """
    try:
        desa_gj = elements_to_geojson(query_overpass(q_desa).get("elements", []), "Desa")
    except Exception as e:
        print(f"    [WARN] Gagal ambil desa {kec_nama}: {e}")
        desa_gj = {"type": "FeatureCollection", "features": []}

    write_json(os.path.join(folder_out, "desa.geojson"), desa_gj)
    print(f"    -> {len(desa_gj['features'])} desa tersimpan.")
    time.sleep(3)

    q_gedung = f"""
    [out:json][timeout:120];
    area["name"~"{kab_nama}",i]["admin_level"="5"]->.kab;
    area["name"~"{kec_nama}",i]["admin_level"="6"](area.kab)->.kec;
    (
      way["building"](area.kec);
    );
    out center;
    """
    try:
        osm_gedung = query_overpass(q_gedung).get("elements", [])
    except Exception as e:
        print(f"    [WARN] Gagal ambil gedung {kec_nama}: {e}")
        osm_gedung = []

    all_pts = [
        Point(el["center"]["lon"], el["center"]["lat"])
        for el in osm_gedung
        if isinstance(el.get("center"), dict) and "lat" in el["center"] and "lon" in el["center"]
    ]
    print(f"    -> {len(all_pts)} titik gedung ditarik.")

    hasil_gedung = {}
    for feat in desa_gj["features"]:
        nama_desa = feat["properties"]["nama"]
        poly = shape(feat["geometry"])
        try:
            luas_km2 = round(transform(proj_to_m, poly).area / 1_000_000, 2)
        except Exception:
            luas_km2 = 0.0

        coords = []
        for pt in all_pts:
            try:
                if poly.contains(pt):
                    coords.append([round(pt.y, 6), round(pt.x, 6)])
            except Exception:
                continue

        hasil_gedung[nama_desa] = {
            "luas_km2": luas_km2,
            "total_gedung": len(coords),
            "gedung": coords,
        }

    write_json(os.path.join(folder_out, "gedung.json"), hasil_gedung)
    time.sleep(3)

print("Selesai membangun data GIS.")
