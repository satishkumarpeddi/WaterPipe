# Water without a motor (Telugu, 9:16)

## Render on your PC
Needs Git, Node 18+, Python 3.9+, FFmpeg on PATH.

    npm install
    python -m pip install -U playwright pillow
    python -m playwright install chromium
    python fetch_assets.py        # optional: 2K textures and street sky from your private repos
    python render_all.py 30 1080  # writes final.mp4 and preview.webp

Preview first: `npm run build`, then double-click `explainer.html`.
Options: `--no-captions --no-host --no-emojis`. Stopped half way? Run the same command again.

## Change something
| What | Where |
|---|---|
| Camera, pose, emoji, per sentence | `src/film.js` (`ROWS`) |
| Caption height and size | `src/config.js` (`CAPTION.y`) |
| Host size | `src/config.js` (`HOST_SCALE`) |

## Troubleshooting
- `ffmpeg` not found: `winget install Gyan.FFmpeg`, then open a new terminal.
- `Executable doesn't exist`: `python -m playwright install chromium`.
- `git pull` refuses: `git stash`, then `git pull`.

## Credits
Host sheet, voice, models and references: supplied by the channel owner (check each model's licence before publishing).
Fetched textures: ambientCG (CC0). Fetched sky: Poly Haven (CC0). Font: Noto Sans Telugu (OFL).
