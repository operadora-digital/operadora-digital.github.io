#!/usr/bin/env python3
"""Barrido rotatorio de la predicción de AEMET por municipio.
Cada ejecución procesa un lote (LOTE) a partir de un cursor y escribe assets/tiempo-mun/<provincia>.json.
Necesita AEMET_API_KEY (nunca va en el repositorio). El límite de peticiones de AEMET NO está verificado:
si recibe un 429 se detiene y guarda lo hecho."""
import json, os, sys, time, datetime, urllib.request, urllib.error, glob

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = os.environ.get("AEMET_API_KEY", "").strip()
LOTE = int(os.environ.get("LOTE_MUNICIPIOS", "300"))
BASE = "https://opendata.aemet.es/opendata/api/prediccion/especifica/municipio/diaria/"
if not KEY:
    sys.exit("Falta AEMET_API_KEY")

class Limite(Exception): pass

def get(url):
    req = urllib.request.Request(url, headers={"api_key": KEY, "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
    except urllib.error.HTTPError as e:
        if e.code == 429: raise Limite()
        raise
    try: return json.loads(raw.decode("utf-8"))
    except UnicodeDecodeError: return json.loads(raw.decode("iso-8859-1"))

def valor(lista, pref=("00-24", "")):
    for p in pref:
        for x in lista or []:
            if x.get("periodo", "") == p and x.get("value") not in (None, ""): return x
    for x in lista or []:
        if x.get("value") not in (None, ""): return x
    return {}

def municipio(cod):
    p1 = get(BASE + cod)
    if p1.get("estado") == 429: raise Limite()
    if p1.get("estado") != 200 or not p1.get("datos"):
        raise RuntimeError(f"{p1.get('estado')} {p1.get('descripcion')}")
    datos = get(p1["datos"])
    dias = []
    for d in datos[0]["prediccion"]["dia"]:
        t = d.get("temperatura", {}); c = valor(d.get("estadoCielo")); ll = valor(d.get("probPrecipitacion"))
        dias.append({"fecha": str(d.get("fecha", ""))[:10], "tmin": t.get("minima"), "tmax": t.get("maxima"),
                     "cielo": c.get("descripcion"),
                     "lluvia": int(ll["value"]) if str(ll.get("value", "")).isdigit() else None})
    return dias[:3]

def main():
    lista = []
    for f in sorted(glob.glob(os.path.join(RAIZ, "assets", "municipios", "*.json"))):
        lista += [r[0] for r in json.load(open(f, encoding="utf-8"))]
    ruta_c = os.path.join(RAIZ, "assets", "tiempo-mun", "_cursor.json")
    try: cur = json.load(open(ruta_c))["cursor"]
    except Exception: cur = 0
    if cur >= len(lista): cur = 0
    lote = lista[cur:cur + LOTE]
    cache, hechos, fallos = {}, 0, 0
    ahora = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="minutes")
    pos = cur
    try:
        for cod in lote:
            prov = cod[:2]
            if prov not in cache:
                try: cache[prov] = json.load(open(os.path.join(RAIZ, "assets", "tiempo-mun", prov + ".json"), encoding="utf-8"))
                except Exception: cache[prov] = {}
            try:
                cache[prov][cod] = {"dias": municipio(cod), "act": ahora}; hechos += 1
            except Limite: raise
            except Exception as e:
                fallos += 1; print("FALLO", cod, e, file=sys.stderr)
            pos += 1
            time.sleep(1.5)
    except Limite:
        print("AEMET devolvió 429: parada y guardado", file=sys.stderr)
    for prov, d in cache.items():
        json.dump(d, open(os.path.join(RAIZ, "assets", "tiempo-mun", prov + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump({"cursor": pos, "total": len(lista)}, open(ruta_c, "w"))
    print(f"municipios ok={hechos} fallos={fallos} cursor={pos}/{len(lista)}")
    if hechos == 0 and lote: sys.exit(1)

main()
