"""Extract and compress 5T 3D brain atlas meshes and 160^3 T1 volume for GitHub Pages.
Usage: python3 scripts/build-brain-atlas-assets.py <path_to_3D_FastSurfer_With_Slices_v4.html>
Outputs:
  assets/brain-atlas/atlas-data.json.gz
  assets/brain-atlas/t1-volume-160.raw.gz
"""
import base64
import gzip
import json
import re
import sys
from pathlib import Path


def round_floats(obj, ndigits=2):
    if isinstance(obj, float):
        return round(obj, ndigits)
    if isinstance(obj, list):
        return [round_floats(x, ndigits) for x in obj]
    if isinstance(obj, dict):
        return {k: round_floats(v, ndigits) for k, v in obj.items()}
    return obj


def extract_const(html, name):
    m = re.search(rf"const {name}\s*=\s*", html)
    if not m:
        raise ValueError(f"Could not find const {name}")
    start = m.end()
    end = html.find(";\n", start)
    if end == -1:
        end = html.find(";", start)
    return json.loads(html[start:end])


def main():
    src_path = Path(sys.argv[1])
    out_dir = Path(__file__).resolve().parents[1] / "assets" / "brain-atlas"
    out_dir.mkdir(parents=True, exist_ok=True)

    html = src_path.read_text(encoding="utf-8")
    meshes = round_floats(extract_const(html, "MESHES"), 2)
    shell = round_floats(extract_const(html, "SHELL"), 2)
    tree = extract_const(html, "TREE")
    vol_meta = extract_const(html, "VOL_META")
    vol_b64 = extract_const(html, "VOL_B64")

    print(f"Extracted {len(meshes)} meshes, shell verts={len(shell['verts'])//3}, tree top={len(tree)}")

    atlas_payload = json.dumps(
        {"meshes": meshes, "shell": shell, "tree": tree, "volMeta": vol_meta},
        separators=(",", ":"),
        ensure_ascii=False,
    ).encode("utf-8")
    atlas_gz = gzip.compress(atlas_payload, compresslevel=9)
    (out_dir / "atlas-data.json.gz").write_bytes(atlas_gz)

    vol_gz = base64.b64decode(vol_b64)
    (out_dir / "t1-volume-160.raw.gz").write_bytes(vol_gz)

    print(
        f"atlas-data.json.gz: {len(atlas_gz)/1024/1024:.2f} MB "
        f"(from {len(atlas_payload)/1024/1024:.2f} MB JSON)"
    )
    print(f"t1-volume-160.raw.gz: {len(vol_gz)/1024/1024:.2f} MB")


if __name__ == "__main__":
    main()
