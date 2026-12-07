import sys
import io
from PIL import Image
from rembg import new_session, remove

SESSION = new_session("u2netp")

def main():
    if len(sys.argv) < 3:
        sys.exit(1)

    in_path = sys.argv[1]
    out_path = sys.argv[2]

    with open(in_path, "rb") as f:
        raw = f.read()

    cutout_bytes = remove(raw, session=SESSION)
    img = Image.open(io.BytesIO(cutout_bytes)).convert("RGBA")

    # Trim excess transparent padding so the cake fills the 3D stage nicely
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    # Pad into a clean square canvas with 6% breathing room
    max_side = max(img.width, img.height)
    pad = int(max_side * 1.12)
    canvas = Image.new("RGBA", (pad, pad), (0, 0, 0, 0))
    offset = ((pad - img.width) // 2, (pad - img.height) // 2)
    canvas.paste(img, offset, img)

    # Cap resolution to 1024x1024 for fast loading
    if pad > 1024:
        canvas = canvas.resize((1024, 1024), Image.Resampling.LANCZOS)

    canvas.save(out_path, format="PNG", optimize=True)

if __name__ == "__main__":
    main()
