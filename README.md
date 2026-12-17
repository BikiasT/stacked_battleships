# stacked_battleships — Shark Sea 3D sandbox

A tiny browser-based 3D game built with [Three.js](https://threejs.org/): swim a shark through an underwater scene and place coral or rocks that stack on the seabed.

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
| `Space` | Swim upward |
| `E` or click | Place coral or a rock in front of the shark |
| Mouse drag or `Q` | Rotate the camera |
| `C` | Clear all placed objects |

Objects land on top of anything already beneath them, and you can swim over or onto them.
