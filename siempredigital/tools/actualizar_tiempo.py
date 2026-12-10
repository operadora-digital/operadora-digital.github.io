#!/usr/bin/env python3
"""Descarga la predicción diaria de AEMET OpenData para las 52 capitales y escribe assets/tiempo.json.
Necesita la variable de entorno AEMET_API_KEY (nunca va en el repositorio).
Fuente: AEMET. Estructura de la respuesta SIN verificar contra datos reales hasta la primera ejecución."""
import json, os, sys, time, datetime, urllib.request

BASE = "https://opendata.aemet.es/opendata/api/prediccion/especifica/municipio/diaria/"
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = os.environ.get("AEMET_API_KEY", "").strip()
if not KEY:
    sys.exit("Falta AEMET_API_KEY")

def get(url):
    req = urllib.request.Request(url, headers={"api_key": KEY, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        raw = r.read()
    try:
        return json.loads(raw.decode("utf-8"))
    except UnicodeDecodeError:
        return json.loads(raw.decode("iso-8859-1"))

def valor_hoy(lista, preferido=("00-24", "")):
    """Elige el valor del periodo diario completo; si no existe, el primero."""
    for p in preferido:
        for x in lista or []:
            if x.get("periodo", "") == p and x.get("value") not in (None, ""):
                return x
    for x in lista or []:
        if x.get("value") not in (None, ""):
            return x
    return {}

def capital(cod):
    paso1 = get(BASE + cod)
    if paso1.get("estado") != 200 or not paso1.get("datos"):
        raise RuntimeError(f"{cod}: respuesta {paso1.get('estado')} {paso1.get('descripcion')}")
    datos = get(paso1["datos"])
    dias = []
    for d in datos[0]["prediccion"]["dia"]:
        t = d.get("temperatura", {})
        cielo = valor_hoy(d.get("estadoCielo"))
        lluvia = valor_hoy(d.get("probPrecipitacion"))
        dias.append({
            "fecha": str(d.get("fecha", ""))[:10],
            "tmin": t.get("minima"), "tmax": t.get("maxima"),
            "cielo": cielo.get("descripcion"),
            "lluvia": int(lluvia["value"]) if str(lluvia.get("value", "")).isdigit() else None,
        })
    return dias[:3]

def main():
    ruta = os.path.join(RAIZ, "assets", "tiempo.json")
    try:
        previo = json.load(open(ruta, encoding="utf-8"))
    except Exception:
        previo = {"capitales": {}}
    out = {"actualizado": None, "fuente": "AEMET", "capitales": previo.get("capitales", {})}
    caps = json.load(open(os.path.join(RAIZ, "assets", "capitales.json"), encoding="utf-8"))
    fallos = 0
    for g in caps:
        for c in g["capitales"]:
            try:
                out["capitales"][c["c"]] = {"nombre": c["n"], "dias": capital(c["c"])}
            except Exception as e:
                fallos += 1
                print("FALLO", c["c"], c["n"], e, file=sys.stderr)
            time.sleep(1.5)
    if fallos < 52:
        out["actualizado"] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="minutes")
    json.dump(out, open(ruta, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Capitales actualizadas: {52 - fallos}/52")
    if fallos == 52:
        sys.exit(1)

main()
