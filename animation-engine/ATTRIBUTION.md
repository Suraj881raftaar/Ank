# Animation Engine Attribution & Reproduction Notes

## Original Creator
- **Project**: `love_letter_ascii.py`
- **Created by**: Neutron.py
- **Instagram**: [@neutron.py](https://instagram.com/neutron.py)
- **GitHub**: [github.com/Biswajit-sahoo-code](https://github.com/Biswajit-sahoo-code)

The file `love_letter_ascii.py` in this directory is the **unmodified original source code** uploaded by the user. All image processing, GrabCut fallback, CLAHE + vibrance toning, multilingual font lookup, mip-pyramid trilinear zoom sampling, sub-pixel cursor word-lens rendering, bokeh defocus, bloom, HUD overlays, typing code window, and `ffmpeg` H.264 encoding pipelines are preserved verbatim.

## Files in This Directory
- `love_letter_ascii.py` — Unmodified original Python animation source.
- `render_cinematic.py` — Thin wrapper that imports the unmodified `love_letter_ascii.py` mosaic engine, expands the stage to the full `720 × 1280` portrait canvas, and omits the baked-in terminal code window, nav bar, and developer HUD.
- `README.md` — Original documentation from the repository.
- `requirements.txt` — Original Python dependencies (`opencv-python`, `numpy`, `Pillow>=10.1`, `fonttools>=4.40`, `imageio-ffmpeg>=0.4.8`).
- `ankita.jpg` — Input photograph used to render Ankita's animation (`978 × 1608`).
- `fonts/` — Cached Google Noto Sans fonts (Regular, SemiBold/Medium, Bold) used for complex script shaping via Pillow + `libraqm`.

## How Ankita's MP4 Was Rendered
Rendered directly using Python 3.11.2, `opencv-python-headless 5.1.0`, `numpy 2.4.6`, `Pillow 13.0.0` (`libraqm: True`), `fonttools 4.69.1`, `imageio-ffmpeg 0.8.2`, and system `ffmpeg`:

```bash
python3 animation-engine/love_letter_ascii.py \
  --photo animation-engine/ankita.jpg \
  --out public/media/love_letter_ankita.mp4 \
  --still ankita_mosaic_still.png \
  --no-seg \
  --eye 0.28,0.30 \
  --lips 0.24,0.76 \
  --earring 0.26,0.52 \
  --hair 0.64,0.65
```

### Parameter Rationale (No Source Modifications Required)
- `--no-seg`: The original GrabCut foreground seeds assume a waist-up portrait with background objects on the upper-right (`x > 0.85, y < 0.46`). Because Ankita's photo is a full-frame close-up portrait, `--no-seg` invokes the script's built-in soft ellipse fallback so her forehead stays evenly illuminated.
- `--eye`, `--lips`, `--earring`, `--hair`: Calibrated within the photo's safe interior margins so the ~3× camera zoom remains filled edge-to-edge with multilingual text.
- **Languages rendered**: **56 of 59 languages** (`5,220` words total). Japanese, Chinese, and Korean were skipped automatically by the script because no CJK font file was present in the build container.

### Mobile Web Optimization Pass
The original script encodes an archival master at `-crf 17` (~78 MB, ~29.5 Mbps due to dense high-frequency typography and per-frame dither). A lossless-perception web pass was run afterwards using `ffmpeg` so the video streams smoothly on mobile networks:

```bash
ffmpeg -y -i master.mp4 \
  -c:v libx264 -preset medium -crf 24 \
  -maxrate 4500k -bufsize 9000k \
  -profile:v high -level 4.0 -pix_fmt yuv420p \
  -movflags +faststart \
  public/media/love_letter_ankita.mp4
```

Final web output: `720 × 1280`, `30 fps`, `22.00s`, H.264 High (`yuv420p`), `+faststart`, ~12.1 MB.
