import json, os, time, urllib.request, urllib.parse
import geopandas as gpd
from shapely.geometry import Point

os.makedirs("mapping/data/fokus", exist_ok=True)

with open("mapping/manifest.json", "r", encoding="utf-8") as f:
    manifest = json.load(f)

# 1. Unduh batas Administrasi Level 2 (Kabupaten) & Level 3 (Kecamatan) Jateng
URL_KAB = "https://raw.githubusercontent.com/superpikar/indonesia-geojson/master/indonesia-prov-kab.geojson"
URL_KEC = "https://raw.githubusercontent.com/ans-4175/peta-indonesia-geojson/master/indonesia-kec.geojson"
URL_DESA = "https://raw.githubusercontent.com/ans-4175/peta-indonesia-geojson/master/indonesia-desa.geojson"

print("Mengunduh batas Kabupaten & Kecamatan...")
gdf_kab = gpd.read_file(URL_KAB)
gdf_kab = gdf_kab[gdf_kab.apply(lambda r: any(k in str(r.values) for k in ["Kebumen", "Banjarnegara"]), axis=1)]
gdf_kab["geometry"] = gdf_kab["geometry"].simplify(0.001, preserve_topology=True)
gdf_kab.to_file("mapping/data/kab_kebumen_banjar.geojson", driver="GeoJSON")

gdf_kec = gpd.read_file(URL_KEC)
gdf_kec = gdf_kec[gdf_kec.apply(lambda r: any(k in str(r.values) for k in ["Kebumen", "Banjarnegara"]), axis=1)]
gdf_kec["geometry"] = gdf_kec["geometry"].simplify(0.0005, preserve_topology=True)
gdf_kec.to_file("mapping/data/kec_kebumen_banjar.geojson", driver="GeoJSON")

# 2. Proses Kecamatan yang aktif saja
aktif_list = [w for w in manifest["wilayah"] if w.get("aktif")]
if aktif_list:
    print("Memuat layer desa untuk filter kecamatan aktif...")
    gdf_desa_all = gpd.read_file(URL_DESA)

for item in aktif_list:
    kec_nama = item["kecamatan"]
    kab_nama = item["kabupaten"]
    folder_out = f"mapping/data/fokus/{item['kode']}_{kec_nama.lower()}"
    os.makedirs(folder_out, exist_ok=True)
    print(f"Memproses Kec. {kec_nama} ({kab_nama})...")

    # Filter desa dalam kecamatan ini
    desa_kec = gdf_desa_all[
        gdf_desa_all.apply(lambda r: kec_nama.lower() in str(r.values).lower() and kab_nama.lower() in str(r.values).lower(), axis=1)
    ].copy()
    desa_kec["geometry"] = desa_kec["geometry"].simplify(0.0002, preserve_topology=True)
    desa_kec.to_file(f"{folder_out}/desa.geojson", driver="GeoJSON")

    # Ambil bounding box kecamatan untuk sedot titik bangunan dari Overpass API
    minx, miny, maxx, maxy = desa_kec.total_bounds
    overpass_query = f"""
    [out:json][timeout:60];
    way["building"]({miny},{minx},{maxy},{maxx});
    out center;
    """
    req = urllib.request.Request(
        "https://overpass-api.de/api/interpreter",
        data=urllib.parse.urlencode({"data": overpass_query}).encode("utf-8")
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        osm_data = json.loads(resp.read().decode("utf-8"))

    pts = [Point(el["center"]["lon"], el["center"]["lat"]) for el in osm_data.get("elements", []) if "center" in el]
    gdf_pts = gpd.GeoDataFrame(geometry=pts, crs="EPSG:4326")

    # Kelompokkan titik gedung ke masing-masing desa
    hasil_gedung = {}
    desa_utm = desa_kec.to_crs(epsg=32749) # UTM Zone 49S (Jawa Tengah) untuk hitung luas akurat
    for idx, row in desa_kec.iterrows():
        nama_desa = next((str(v) for k, v in row.items() if "desa" in k.lower() or "kel" in k.lower() or "name" in k.lower()), f"Desa_{idx}")
        luas_km2 = round(desa_utm.loc[idx, "geometry"].area / 1_000_000, 2)
        in_desa = gdf_pts[gdf_pts.within(row["geometry"])]
        coords = [[round(p.y, 6), round(p.x, 6)] for p in in_desa.geometry]
        hasil_gedung[nama_desa] = {
            "luas_km2": luas_km2,
            "total_gedung": len(coords),
            "gedung": coords
        }

    with open(f"{folder_out}/gedung.json", "w", encoding="utf-8") as f:
        json.dump(hasil_gedung, f, separators=(",", ":"))
    time.sleep(3)

print("Selesai!")
