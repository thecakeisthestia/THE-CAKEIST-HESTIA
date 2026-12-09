import os
import io
import urllib.request
from PIL import Image
from rembg import new_session, remove

SESSION = new_session("u2netp")
OUT_DIR = os.path.join(os.getcwd(), "public", "images", "stack")
os.makedirs(OUT_DIR, exist_ok=True)

SOURCES = {
    "cake-base.png": "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=900&q=85",
    "chocolate-slab.png": "https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=900&q=85",
    "cream-layer.png": "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=85",
    "cake-top.png": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85",
    "plate.png": "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
}

def make_cutout(url, out_path):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        raw = resp.read()
    cutout_bytes = remove(raw, session=SESSION)
    img = Image.open(io.BytesIO(cutout_bytes)).convert("RGBA")
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    max_side = max(img.width, img.height)
    pad = int(max_side * 1.08)
    canvas = Image.new("RGBA", (pad, pad), (0, 0, 0, 0))
    canvas.paste(img, ((pad - img.width) // 2, (pad - img.height) // 2), img)
    if pad > 800:
        canvas = canvas.resize((800, 800), Image.Resampling.LANCZOS)
    canvas.save(out_path, format="PNG", optimize=True)
    print("Saved", out_path, os.path.getsize(out_path))

for fname, url in SOURCES.items():
    make_cutout(url, os.path.join(OUT_DIR, fname))
