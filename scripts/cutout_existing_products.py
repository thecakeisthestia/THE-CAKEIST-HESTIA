import os
import io
import json
import urllib.request
from PIL import Image
from rembg import new_session, remove

SESSION = new_session("u2netp")

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "")
SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

if not SUPABASE_URL or not SERVICE_KEY:
    env_path = os.path.join(os.path.dirname(__file__), "..", ".env.local")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as ef:
            for line in ef:
                line = line.strip()
                if line.startswith("NEXT_PUBLIC_SUPABASE_URL="):
                    SUPABASE_URL = line.split("=", 1)[1].strip()
                elif line.startswith("SUPABASE_SERVICE_ROLE_KEY="):
                    SERVICE_KEY = line.split("=", 1)[1].strip()

def request_json(method, path, body=None, content_type="application/json"):
    url = f"{SUPABASE_URL}{path}"
    data = json.dumps(body).encode("utf-8") if isinstance(body, (dict, list)) else body
    headers = {
        "apikey": SERVICE_KEY,
        "Authorization": f"Bearer {SERVICE_KEY}",
        "Content-Type": content_type,
    }
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read().decode("utf-8")
        return json.loads(raw) if raw else None

def process_image(img_url):
    req = urllib.request.Request(img_url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        raw = resp.read()

    cutout_bytes = remove(raw, session=SESSION)
    img = Image.open(io.BytesIO(cutout_bytes)).convert("RGBA")
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    max_side = max(img.width, img.height)
    pad = int(max_side * 1.12)
    canvas = Image.new("RGBA", (pad, pad), (0, 0, 0, 0))
    canvas.paste(img, ((pad - img.width) // 2, (pad - img.height) // 2), img)

    if pad > 1024:
        canvas = canvas.resize((1024, 1024), Image.Resampling.LANCZOS)

    buf = io.BytesIO()
    canvas.save(buf, format="PNG", optimize=True)
    return buf.getvalue()

def main():
    products = request_json("GET", "/rest/v1/products?select=id,slug,images")
    for prod in products:
        pid = prod["id"]
        slug = prod["slug"]
        imgs = prod.get("images") or []
        if not imgs:
            continue

        new_urls = []
        for idx, url in enumerate(imgs):
            if url.endswith("-cutout.png"):
                new_urls.append(url)
                continue
            print(f"Cutting out {slug} [{idx}]...")
            png_bytes = process_image(url)
            obj_name = f"{slug}-{idx}-cutout.png"
            upload_req = urllib.request.Request(
                f"{SUPABASE_URL}/storage/v1/object/product-images/{obj_name}",
                data=png_bytes,
                headers={
                    "apikey": SERVICE_KEY,
                    "Authorization": f"Bearer {SERVICE_KEY}",
                    "Content-Type": "image/png",
                    "x-upsert": "true",
                },
                method="POST",
            )
            with urllib.request.urlopen(upload_req, timeout=30):
                pass
            public_url = f"{SUPABASE_URL}/storage/v1/object/public/product-images/{obj_name}"
            new_urls.append(public_url)

        request_json("PATCH", f"/rest/v1/products?id=eq.{pid}", {"images": new_urls})
        print(f"Updated {slug} -> {new_urls[0]}")

if __name__ == "__main__":
    main()
