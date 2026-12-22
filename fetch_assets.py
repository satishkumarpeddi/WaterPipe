#!/usr/bin/env python3
"""Copies the better 2K textures and street HDRI from your private asset repos into assets/real/.
Uses your own git login. Nothing here is committed. The film also builds without it."""
import io, pathlib, shutil, subprocess, zipfile
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent
SRC, OUT = ROOT / "assets/real/_src", ROOT / "assets/real"
REPOS = ["Elevator-Cable", "3D-assests"]
SETS = {"concrete": "Elevator-Cable/assets/Concrete049_2K-JPG.zip",
        "brick": "Elevator-Cable/assets/Bricks113A_2K-JPG.zip",
        "asphalt": "Elevator-Cable/assets/Asphalt033_2K-JPG.zip",
        "grass": "Elevator-Cable/assets/Grass004_2K-JPG.zip",
        "soil": "3D-assests/Ground012_2K-JPG.zip"}
MAPS = {"color": "_Color.jpg", "normal": "_NormalGL.jpg", "rough": "_Roughness.jpg"}

(OUT / "tex").mkdir(parents=True, exist_ok=True)
for name in REPOS:
    if not (SRC / name).exists():
        subprocess.run(["git", "clone", "--depth", "1",
                        f"https://github.com/satishkumarpeddi/{name}", str(SRC / name)], check=False)
for surface, rel in SETS.items():
    try:
        with zipfile.ZipFile(SRC / rel) as z:
            for kind, end in MAPS.items():
                member = next(n for n in z.namelist() if n.endswith(end))
                Image.open(io.BytesIO(z.read(member))).convert("RGB").resize((1024, 1024)).save(
                    OUT / "tex" / f"{surface}_{kind}.jpg", quality=90)
        print("got", surface)
    except (OSError, StopIteration, zipfile.BadZipFile):
        print("MISSING", surface, rel)
sky = SRC / "Elevator-Cable/assets/urban_street_04_2k.exr"
if sky.exists():
    shutil.copy(sky, OUT / "sky.exr")
    print("got sky")
else:
    print("MISSING sky", sky)
