#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
render_cinematic.py
===================
Runs the original love_letter_ascii.py mosaic engine (by Neutron.py,
@neutron.py, github.com/Biswajit-sahoo-code) WITHOUT modifying it, while
expanding the stage to the full 720x1280 (9:16) portrait frame and omitting
the baked-in coding terminal window, HUD counters, nav bar, and "made with
code" footer so the finished MP4 is pure romantic cinema.
"""
import argparse
import math
import subprocess
import shutil
import sys
import time
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import love_letter_ascii as ll  # noqa: E402

# Expand the stage to fill the entire 720x1280 vertical frame.
ll.VH = ll.VID_H


class CinematicRenderer(ll.Renderer):
    """Uses the exact Mosaic, hero text, camera path, word-lens, bokeh, and
    glowing serif captions from love_letter_ascii.py without any code window
    or developer HUD."""

    def __init__(self, mo, hero, duration):
        super().__init__(mo, hero, duration)
        # Fit the 978x1608 portrait cleanly edge-to-edge inside 720x1280 (no top/bottom bars).
        self.s_full = min(mo.H * ll.VW / ll.VH, mo.W)
        ft = self.ft
        C = (0.5, 0.5)
        self.cam_wp = [
            (0.0, C, 0.37),
            (4.8, C, 1.0),
            (6.0, C, 0.98),
            (8.4, ft["eye"], 0.38),
            (9.6, ft["eye"], 0.37),
            (10.8, ft["lips"], 0.38),
            (11.8, ft["lips"], 0.37),
            (12.8, ft["earring"], 0.38),
            (13.6, ft["earring"], 0.37),
            (14.6, ft["hair"], 0.39),
            (16.0, ft["hair"], 0.38),
            (18.3, C, 1.0),
            (19.4, C, 0.97),
            (22.0, C, 0.37),
        ]
        self.captions = [
            (2.5, 4.7, ["every word, a different language…"]),
            (4.9, 6.7, ["…till the letter became you."]),
            (16.3, 18.2, ["every glow is “I love you”", "in another language."]),
            (18.4, 20.1, ["every word, still says you ♥"]),
        ]
        # Shift vignette softly around the full 9:16 frame.
        r = np.hypot(self.XV - ll.VW / 2, (self.YV - ll.VH / 2) * 0.68) / (ll.VW * 0.88)
        self.vig = (1 - 0.50 * np.clip(r, 0, 1) ** 2.2)[..., None].astype(np.float32)

    def _static(self):
        # Pure obsidian-burgundy gradient backdrop behind any edge fade (no UI chrome).
        gy = np.linspace(0, 1, ll.VID_H, dtype=np.float32)[:, None, None]
        col = np.array([7, 3, 6], np.float32) * (1 - gy) + np.array([4, 2, 4], np.float32) * gy
        self.static = np.repeat(col, ll.VID_W, axis=1).astype(np.uint8)

    def _cam(self, t):
        cx, cy, s = super()._cam(t)
        # Clamp centre smoothly during zooms so the portrait fills the 9:16 stage.
        sh = s * ll.VH / ll.VW
        if s <= self.W:
            cx = min(max(cx, s / 2), self.W - s / 2)
        else:
            cx = self.W / 2
        if sh <= self.H:
            cy = min(max(cy, sh / 2), self.H - sh / 2)
        else:
            cy = self.H / 2
        return float(cx), float(cy), float(s)

    def overlay(self, img, t, info):
        """Soft glowing captions and a delicate rose spotlight ring with language
        label—no terminal, no code, no arrow cursor, no counters, no nav bar."""
        mo = self.mo

        # Soft glowing halo dot at the focal point during the lens journey
        if info["c_alpha"] > 0.02:
            x, y = int(info["cvx"]), int(info["cvy"])
            pulse = 14 + 5 * math.sin(t * 4.5)
            ring = img.copy()
            cv2.circle(ring, (x, y), int(pulse), (242, 189, 208), 1, cv2.LINE_AA)
            cv2.circle(ring, (x, y), 3, (255, 240, 245), -1, cv2.LINE_AA)
            cv2.addWeighted(ring, info["c_alpha"] * 0.85, img, 1 - info["c_alpha"] * 0.85, 0, img)

        pil = Image.fromarray(img).convert("RGBA")
        ov = Image.new("RGBA", pil.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)

        # Glowing serif-italic poetic captions near the lower-third of the full frame
        for (a, b, lines) in self.captions:
            al = ll.fade(t, a, b, 0.45)
            if al > 0.01:
                y0 = 108 if len(lines) == 1 else 92
                for i, line in enumerate(lines):
                    self._glow_text(ov, line, (ll.VW / 2, y0 + i * 44), al)

        # Subtle floating language whisper tag during close-up lens moments
        if info["c_alpha"] > 0.02 and info["sp"] > 0.5:
            L = mo.langs[self._tip_lang(t, info["cwx"], info["cwy"])]
            f_l = ll.get_font(L["font"], 14)
            head = L["name"].title() + "  ·  "
            w1, w2 = self.f_tip.getlength(head), f_l.getlength(L["text"])
            bw = w1 + w2 + 24
            tx = min(max(info["cvx"] - bw / 2, 18), ll.VW - bw - 18)
            ty = min(max(info["cvy"] + 28, 36), ll.VH - 64)
            al = int(215 * min(1.0, (info["sp"] - 0.5) * 3.0) * info["c_alpha"])
            d.rounded_rectangle(
                (tx, ty, tx + bw, ty + 30),
                15,
                fill=(22, 7, 14, al),
                outline=(242, 189, 208, int(al * 0.65)),
            )
            d.text((tx + 12, ty + 15), head, font=self.f_tip, fill=(242, 189, 208, al), anchor="lm")
            d.text((tx + 12 + w1, ty + 15), L["text"], font=f_l, fill=(248, 241, 235, al), anchor="lm")
        else:
            self.tip = None

        pil.alpha_composite(ov)
        return np.asarray(pil.convert("RGB"))

    def frame(self, t_real):
        t = t_real * self.T / self.duration
        img, info = self.stage(t)
        return self.overlay(img, t, info)


def open_mobile_writer(path, fps):
    """Encodes directly to H.264 High yuv420p with +faststart and mobile-friendly bitrate."""
    exe = shutil.which("ffmpeg")
    if not exe:
        import imageio_ffmpeg
        exe = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [
        exe, "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{ll.VID_W}x{ll.VID_H}",
        "-r", str(fps), "-i", "-",
        "-c:v", "libx264", "-preset", "medium",
        "-crf", "24", "-maxrate", "4500k", "-bufsize", "9000k",
        "-profile:v", "high", "-level", "4.0",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(path),
    ]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    return lambda fr: p.stdin.write(fr.tobytes()), lambda: (p.stdin.close(), p.wait())


def main():
    ap = argparse.ArgumentParser(description="Terminal-free cinematic render of love_letter_ascii.py")
    ap.add_argument("--photo", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--poster", help="optional JPEG poster path saved from t=5.2s")
    ap.add_argument("--world", type=int, default=5400)
    ap.add_argument("--row", type=int, default=22)
    ap.add_argument("--fps", type=int, default=ll.FPS)
    ap.add_argument("--duration", type=float, default=ll.REF_DURATION)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--no-seg", action="store_true")
    ap.add_argument("--snap", help="comma separated seconds to dump PNG previews and exit")
    for k in ll.FEATURES:
        ap.add_argument(f"--{k}")
    a = ap.parse_args()

    for k in ll.FEATURES:
        v = getattr(a, k)
        if v:
            ll.FEATURES[k] = tuple(float(c) for c in v.split(","))

    t0 = time.time()
    print("1/3 building the word mosaic ...")
    mo = ll.Mosaic(a.photo, a.world, a.row, a.seed, not a.no_seg)
    print(f"    {mo.n_words:,} words, {len(mo.langs)} languages ({time.time() - t0:.1f}s)")

    print("2/3 building hero text & renderer ...")
    hero_img, _ = ll.build_hero(mo)
    new_s = int(round(hero_img.shape[0] * 0.58))
    hero_img = cv2.resize(hero_img, (new_s, new_s), interpolation=cv2.INTER_AREA)
    hero = (hero_img, (mo.W / 2 - new_s / 2, mo.H / 2 - new_s / 2))
    r = CinematicRenderer(mo, hero, a.duration)

    if a.snap:
        for tt in a.snap.split(","):
            fr = r.frame(float(tt) * a.duration / ll.REF_DURATION)
            out_p = f"/tmp/cin_snap_{float(tt):05.2f}.png"
            cv2.imwrite(out_p, cv2.cvtColor(fr, cv2.COLOR_RGB2BGR))
            print("    saved", out_p)
        return

    if a.poster:
        poster_fr = r.frame(5.2 * a.duration / ll.REF_DURATION)
        cv2.imwrite(a.poster, cv2.cvtColor(poster_fr, cv2.COLOR_RGB2BGR), [int(cv2.IMWRITE_JPEG_QUALITY), 88])
        print("    saved poster", a.poster)

    n = int(round(a.duration * a.fps))
    print(f"3/3 rendering {n} frames -> {a.out} ...")
    write, close = open_mobile_writer(a.out, a.fps)
    for i in range(n):
        write(r.frame(i / a.fps))
        if i % 60 == 0:
            print(f"    frame {i}/{n} ({time.time() - t0:.1f}s)", flush=True)
    close()
    print(f"done -> {a.out} ({time.time() - t0:.1f}s)")


if __name__ == "__main__":
    main()
