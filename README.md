# stacked_battleships — Stacked Blocks 3D sandbox

A tiny browser-based 3D game built with [Three.js](https://threejs.org/): walk a character around a field, jump, and drop random objects that stack on top of each other.

## Run locally

```bash
python3 serve.py          # serves on http://localhost:8000 and opens your browser
python3 serve.py 9000     # optional: pick another port
```

Three.js is loaded from a CDN, so an internet connection is needed the first time.

## Controls

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` / arrows | Move (relative to the camera) |
| `Space` | Jump |
| `E` or click | Place a random object in front of you |
| Mouse drag or `Q` | Rotate the camera |
| `C` | Clear all placed objects |

Objects land on top of anything already beneath them, and you can jump onto them to climb.
