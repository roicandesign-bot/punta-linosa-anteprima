"""Materiale originale di puntalinosa.com: scarica, alleggerisce, controlla.

  python -I tools/media.py --scarica    # pagine + immagini + video in originali/
  python -I tools/media.py --converti   # WebP 800/1600 e video leggero in docs/assets
  python -I tools/media.py --check      # controlla limiti e manifest
"""
import html
import json
import re
import subprocess
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if sys.platform == "win32" and not str(ROOT).startswith("\\\\?\\"):
    ROOT = Path("\\\\?\\" + str(ROOT))  # percorsi oltre 260 caratteri
ORIG = ROOT / "originali"
IMG_OUT = ROOT / "docs" / "assets" / "img"
VID_OUT = ROOT / "docs" / "assets" / "video"
MANIFEST = ROOT / "tools" / "media.json"
SITE = "https://www.puntalinosa.com/"
UA = {"User-Agent": "Mozilla/5.0"}
MAX_IMG = 400 * 1024
MAX_VID = 6 * 1024 * 1024
WIDTHS = (800, 1600)

PAGES = {
    "index": "index.php",
    "chi-siamo": "chi-siamo10100.html",
    "storia": "chi-siamo/storia10119.html",
    "stabilimenti": "chi-siamo/stabilimenti10121.html",
    "come-lavoriamo": "come-lavoriamo10122.html",
    "filiera-diretta": "come-lavoriamo/filiera-diretta10123.html",
    "area-di-pesca": "come-lavoriamo/l-area-di-pesca10146.html",
    "alta-qualita": "come-lavoriamo/alta-qualita10149.html",
    "eccellenze": "le-eccellenze10127.html",
    "crostacei": "le-eccellenze/crostacei10132.html",
    "pesci": "le-eccellenze/pesci10133.html",
    "molluschi": "le-eccellenze/molluschi10155.html",
    "conservati": "le-eccellenze/conservati10130.html",
    "lavorati": "le-eccellenze/i-prodotti-lavorati10142.html",
    "marinati-affumicati": "le-eccellenze/prodotti-marinati-affumicati10131.html",
    "navi-e-pesca": "le-navi-e-la-pesca10141.html",
    "piatti": "i-nostri-piatti10154.html",
    "contatti": "contatti.php",
}
SKIP = re.compile(r"social/|button_|loader|favicon", re.I)
MEDIA = re.compile(
    r"""url\(\s*['"]([^'"()>]+\.(?:jpe?g|png|webp|gif))['"]"""  # sfondi, anche con spazi nel nome
    r"""|(?:src|data-src|data-lazyload|href|url\()\s*=?\s*['"]?([^'"()\s>]+\.(?:jpe?g|png|webp|gif|mp4))""",
    re.I,
)
HEAD = re.compile(r"<h[1-4][^>]*>(.*?)</h[1-4]>", re.I | re.S)


def get(url: str) -> bytes:
    req = urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%"), headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def text(s: str) -> str:
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s))).strip()


def nome(path: str) -> str:
    """'_gallery/3440/CarpaccioG.Rosso.jpg' -> 'g3440-carpacciog-rosso'"""
    p = Path(path)
    base = unicodedata.normalize("NFKD", p.stem).encode("ascii", "ignore").decode()
    base = re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")
    m = re.search(r"_gallery/(\d+)/", path)
    pref = f"g{m.group(1)}-" if m else ""
    return (pref + base)[:40].rstrip("-")


def orig_file(path: str) -> Path:
    """File originale salvato con nome corto (Windows limita i percorsi a 260 caratteri)."""
    return ORIG / (nome(path) + Path(path).suffix.lower())


def scarica() -> None:
    ORIG.mkdir(exist_ok=True)
    (ORIG / "pagine").mkdir(exist_ok=True)
    voci, visti = [], set()
    for slug, rel in PAGES.items():
        raw = get(SITE + rel).decode("latin-1")
        (ORIG / "pagine" / f"{slug}.html").write_text(raw, encoding="utf-8")
        for m in MEDIA.finditer(raw):
            url = urllib.parse.urljoin(SITE + rel, m.group(1) or m.group(2))
            if not url.startswith(SITE) or SKIP.search(url):
                continue
            path = urllib.parse.unquote(url[len(SITE):])
            heads = [text(h) for h in HEAD.findall(raw[: m.start()]) if text(h)]
            voci.append({"original": path, "page": slug, "context": heads[-1] if heads else ""})
            if path in visti:
                continue
            visti.add(path)
            dest = orig_file(path)
            if not dest.exists():
                dest.write_bytes(get(url))
    MANIFEST.write_text(json.dumps(voci, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"pagine {len(PAGES)}, file unici {len(visti)}, citazioni {len(voci)}")


def converti() -> None:
    from PIL import Image, ImageOps

    IMG_OUT.mkdir(parents=True, exist_ok=True)
    VID_OUT.mkdir(parents=True, exist_ok=True)
    voci = json.loads(MANIFEST.read_text(encoding="utf-8"))
    fatti = {}
    for v in voci:
        src = orig_file(v["original"])
        if src.suffix.lower() == ".mp4":
            out = VID_OUT / "apertura.mp4"
            if not out.exists():
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-an",
                                "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-crf", "28",
                                "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                                str(out)], check=True)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "1", "-i", str(src),
                                "-frames:v", "1", "-vf", "scale='min(1600,iw)':-2", "-q:v", "4",
                                str(VID_OUT / "apertura.jpg")], check=True)
            v.update(file="video/apertura.mp4", w=1280, h=0)
            continue
        n = nome(v["original"])
        if n not in fatti:
            with Image.open(src) as im:
                trasparente = im.mode in ("RGBA", "LA") or "transparency" in im.info
                im = ImageOps.exif_transpose(im).convert("RGBA" if trasparente else "RGB")
                fatti[n] = im.size
                for w in WIDTHS:
                    r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
                    r.save(IMG_OUT / f"{n}-{w}.webp", "WEBP", quality=78, method=6)
        v.update(file=f"img/{n}", w=fatti[n][0], h=fatti[n][1])
    MANIFEST.write_text(json.dumps(voci, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"immagini {len(fatti)}")


def check() -> int:
    errori = []
    if not MANIFEST.exists():
        print("FAIL: manca tools/media.json")
        return 1
    voci = json.loads(MANIFEST.read_text(encoding="utf-8"))
    for v in voci:
        if "file" not in v:
            errori.append(f"non convertito: {v['original']}")
            continue
        if v["file"].startswith("img/"):
            for w in WIDTHS:
                f = ROOT / "docs" / "assets" / f"{v['file']}-{w}.webp"
                if not f.exists():
                    errori.append(f"manca {f.name}")
                elif f.stat().st_size > MAX_IMG:
                    errori.append(f"troppo pesante {f.name} {f.stat().st_size // 1024} KB")
    vid = VID_OUT / "apertura.mp4"
    if not vid.exists() or not (VID_OUT / "apertura.jpg").exists():
        errori.append("manca il video di apertura o il suo poster")
    elif vid.stat().st_size > MAX_VID:
        errori.append(f"video troppo pesante {vid.stat().st_size // 1024} KB")
    for e in errori:
        print("FAIL:", e)
    n = len({v.get("file") for v in voci})
    print(f"{'OK' if not errori else 'ERRORI ' + str(len(errori))}: {n} file nel manifest")
    return 1 if errori else 0


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "--check"
    if arg == "--scarica":
        scarica()
    elif arg == "--converti":
        converti()
    else:
        sys.exit(check())
