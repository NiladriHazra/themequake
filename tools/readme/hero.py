# the moving picture at the top of the README: six films side by side, each begun somewhere else in the loop.
# needs ffmpeg and Pillow: python3 tools/readme/hero.py
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]
tiles = root / "apps/web/static/tiles"
# the film, and how far into the loop it begins, in seconds. each one starts and ends on its still, so any place will do
FILMS = [("event-horizon", 0), ("mercury", 2.4), ("kintsugi", 1.0), ("fluted-glass", 3.8), ("paper-plane", 1.8), ("tablecloth", 5.0)]
W, H, GAP, FPS, LOOP = 392, 220, 12, 20, 6.1
COUNT = round(LOOP * FPS)


def film(item):
    name, late = item
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", tiles / f"{name}.mp4", "-vf", f"crop=iw:iw*{H}/{W},fps={FPS},scale={W}:{H}:flags=lanczos,tpad=stop_mode=clone:stop_duration=4", "-frames:v", str(COUNT), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True, check=True,
    ).stdout
    n, cut = W * H * 3, round(late * FPS)
    frames = [Image.frombytes("RGB", (W, H), raw[i * n:(i + 1) * n]) for i in range(COUNT)]
    return frames[-cut:] + frames[:-cut] if cut else frames


films = list(ThreadPoolExecutor().map(film, FILMS))
corner = Image.new("L", (W * 4, H * 4))
ImageDraw.Draw(corner).rounded_rectangle([0, 0, W * 4 - 1, H * 4 - 1], 40, fill=255)
corner = corner.resize((W, H), Image.LANCZOS)
out = []
for i in range(COUNT):
    page = Image.new("RGBA", (W * 3 + GAP * 2, H * 2 + GAP))
    for k, f in enumerate(films):
        page.paste(f[i], (k % 3 * (W + GAP), k // 3 * (H + GAP)), corner)
    out.append(page)
to = root / "docs/themequake.webp"
out[0].save(to, save_all=True, append_images=out[1:], duration=1000 // FPS, loop=0, quality=62, method=3)
print(to, f"{to.stat().st_size / 1e6:.1f} MB")
