#!/usr/bin/env python3
"""python render_all.py [fps] [720|1080] [--no-captions] [--no-host] [--no-emojis]
Builds, draws frames (resumable), encodes final.mp4 and preview.webp."""
import base64, hashlib, pathlib, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent
args = [a for a in sys.argv[1:] if not a.startswith("--")]
fps = int(args[0]) if args else 30
res = int(args[1]) if len(args) > 1 else 1080

for tool, fix in [("node", "install Node 18+"), ("npm", "install Node 18+"),
                  ("ffmpeg", "Windows: winget install Gyan.FFmpeg | macOS: brew install ffmpeg")]:
    if not shutil.which(tool):
        sys.exit(f"Missing {tool}: {fix}")
try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sys.exit("Missing playwright: python -m pip install playwright && python -m playwright install chromium")

subprocess.run([shutil.which("npm"), "run", "build"], cwd=ROOT, check=True)
page_file = ROOT / "explainer.html"
query = "?render=1&h=%d" % res
for flag, key in [("--no-captions", "captions"), ("--no-host", "host"), ("--no-emojis", "emojis")]:
    if flag in sys.argv:
        query += f"&{key}=0"
# a new folder whenever the film or the options change, so old frames are never mixed in
tag = hashlib.sha1(page_file.read_bytes() + f"{fps}{query}".encode()).hexdigest()[:10]
frames = ROOT / "frames" / tag
frames.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chromium", args=["--ignore-gpu-blocklist", "--enable-gpu"])
    page = browser.new_page()
    page.on("pageerror", lambda e: print("PAGE ERROR:", e))
    page.goto(page_file.as_uri() + query)
    page.wait_for_function("window.frame || window.failed", timeout=300000)
    if page.evaluate("window.failed"):
        sys.exit("The film failed to load: " + page.evaluate("window.failed"))
    total = int(page.evaluate("window.duration") * fps)
    for i in range(total):
        out = frames / f"{i:05d}.jpg"
        if out.exists():
            continue
        data = page.evaluate("t => window.frame(t)", i / fps)
        tmp = out.with_suffix(".tmp")
        tmp.write_bytes(base64.b64decode(data.split(",", 1)[1]))
        tmp.replace(out)
        if i % fps == 0:
            print(f"\rframe {i}/{total}", end="", flush=True)
    browser.close()

seq = str(frames / "%05d.jpg")
subprocess.run(["ffmpeg", "-y", "-framerate", str(fps), "-i", seq, "-i", str(ROOT / "Assests/voice.mp3"),
                "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                "-af", "apad", "-shortest", str(ROOT / "final.mp4")], check=True)
subprocess.run(["ffmpeg", "-y", "-i", str(ROOT / "final.mp4"), "-vf", "fps=10,scale=360:-2", "-an",
                "-loop", "0", str(ROOT / "preview.webp")], check=False)
print("\nDone: final.mp4")
