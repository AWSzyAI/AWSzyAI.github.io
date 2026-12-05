"""Build multi-module 5T brain display asset for the homepage WebGL renderer.
Reads: assets/brain-atlas/atlas-data.json.gz
Outputs: assets/brain/human-brain-modules.json.gz
"""
import gzip
import json
import math
from pathlib import Path


def decimate_mesh(verts_flat, tris_flat, cell):
    if cell <= 0:
        vs = [verts_flat[i:i + 3] for i in range(0, len(verts_flat), 3)]
        fs = [tris_flat[i:i + 3] for i in range(0, len(tris_flat), 3)]
        return vs, fs

    buckets = {}
    mapping = []
    sums = []
    for i in range(0, len(verts_flat), 3):
        x, y, z = verts_flat[i], verts_flat[i + 1], verts_flat[i + 2]
        k = (math.floor(x / cell), math.floor(y / cell), math.floor(z / cell))
        if k not in buckets:
            buckets[k] = len(sums)
            sums.append([0.0, 0.0, 0.0, 0])
        idx = buckets[k]
        mapping.append(idx)
        sums[idx][0] += x
        sums[idx][1] += y
        sums[idx][2] += z
        sums[idx][3] += 1

    vs = [[s[0] / s[3], s[1] / s[3], s[2] / s[3]] for s in sums]
    fs = []
    seen = set()
    for i in range(0, len(tris_flat), 3):
        f = (mapping[tris_flat[i]], mapping[tris_flat[i + 1]], mapping[tris_flat[i + 2]])
        if len(set(f)) != 3:
            continue
        k = tuple(sorted(f))
        if k in seen:
            continue
        seen.add(k)
        fs.append(f)
    return vs, fs


def merge_and_pack(name, group, role, color, alpha, items, cell):
    all_v = []
    all_f = []
    v_offset = 0
    for it in items:
        vs, fs = decimate_mesh(it["verts"], it["tris"], cell)
        if not vs or not fs:
            continue
        all_v.extend(vs)
        for a, b, c in fs:
            all_f.append((a + v_offset, b + v_offset, c + v_offset))
        v_offset += len(vs)

    assert len(all_v) < 65536, f"{name} exceeds uint16 vertex limit: {len(all_v)}"

    # Delta-encode vertices (x10 integer) and face indices
    dv = []
    acc = [0, 0, 0]
    for x, y, z in all_v:
        for j, val in enumerate((round(x * 10), round(y * 10), round(z * 10))):
            dv.append(val - acc[j])
            acc[j] = val

    df = []
    last = 0
    for a, b, c in all_f:
        for idx in (a, b, c):
            df.append(idx - last)
            last = idx

    cx = sum(v[0] for v in all_v) / len(all_v)
    cy = sum(v[1] for v in all_v) / len(all_v)
    cz = sum(v[2] for v in all_v) / len(all_v)
    print(f"{name:24s} | {role:8s} | {len(all_v):5d} v | {len(all_f):5d} f | center={[round(cx,1), round(cy,1), round(cz,1)]}")
    return {
        "name": name,
        "group": group,
        "role": role,
        "color": color,
        "alpha": alpha,
        "center": [round(cx, 1), round(cy, 1), round(cz, 1)],
        "v": dv,
        "f": df,
    }


def main():
    root = Path(__file__).resolve().parents[1]
    atlas = json.loads(gzip.decompress((root / "assets/brain-atlas/atlas-data.json.gz").read_bytes()))
    by_id = {m["id"]: m for m in atlas["meshes"]}
    by_branch = {}
    for m in atlas["meshes"]:
        by_branch.setdefault(m["branch"], []).append(m)

    # Exclude entorhinal from temporal cortex shell so it renders as its own magenta limbic highlight
    temporal_ctx = [m for m in by_branch.get("telencephalon.ctx_temporal", []) if m["id"] not in (1006, 2006)]
    frontal_ctx = by_branch.get("telencephalon.ctx_frontal", []) + by_branch.get("telencephalon.ctx_limbic", [])
    parietal_ctx = by_branch.get("telencephalon.ctx_parietal", [])
    occipital_ctx = by_branch.get("telencephalon.ctx_occipital", [])

    specs = [
        # Cortical lobe shells (translucent glass, subtle lobe tints)
        ("ctx-frontal", "cortex", "cortex", "#5EEAD4", 0.14, frontal_ctx, 3.6),
        ("ctx-parietal", "cortex", "cortex", "#7DD3FC", 0.13, parietal_ctx, 3.6),
        ("ctx-temporal", "cortex", "cortex", "#A7F3D0", 0.14, temporal_ctx, 3.6),
        ("ctx-occipital", "cortex", "cortex", "#93C5FD", 0.13, occipital_ctx, 3.6),

        # Brainstem & Cerebellum (soft indigo/slate translucent solid, smooth normals)
        ("cerebellum", "hindbrain", "hindbrain", "#5B7FA6", 0.42, [by_id[8], by_id[47]], 2.6),
        ("brainstem", "hindbrain", "hindbrain", "#6488B4", 0.56, [by_id[16]], 1.8),

        # Visual pathway & thalamic relay
        ("eyeballs", "visual", "glass", "#7DD3FC", 0.34, [by_id[9910]], 1.6),
        ("retina", "visual", "core", "#F59E0B", 0.96, [by_id[9911]], 0.0),
        ("optic-pathway", "visual", "core", "#FACC15", 0.95, [by_id[9903], by_id[9912]], 0.0),
        ("thalamus", "visual", "core", "#10B981", 0.88, [by_id[10], by_id[49]], 1.4),
        ("lgn", "visual", "anchor", "#34D399", 1.00, [by_id[9952]], 0.0),
        ("mgn", "visual", "anchor", "#60A5FA", 1.00, [by_id[9953]], 0.0),

        # Limbic / Memory
        ("hippocampus", "limbic", "core", "#F59E0B", 0.94, [by_id[17], by_id[53]], 1.3),
        ("amygdala", "limbic", "core", "#EF4444", 0.96, [by_id[18], by_id[54]], 0.0),
        ("entorhinal", "limbic", "core", "#EC4899", 0.90, [by_id[1006], by_id[2006]], 1.5),

        # Striatum & NAc
        ("striatum", "basal", "core", "#38BDF8", 0.78, [by_id[11], by_id[50], by_id[12], by_id[51]], 1.8),
        ("accumbens", "basal", "core", "#A855F7", 0.95, [by_id[26], by_id[58]], 0.0),

        # Rhythm & Endocrine
        ("pineal", "rhythm", "anchor", "#22C55E", 1.00, [by_id[9901]], 0.0),
        ("scn", "rhythm", "anchor", "#FDE047", 1.00, [by_id[9951]], 0.0),
        ("hypothalamus", "rhythm", "core", "#FB923C", 0.94, [by_id[9904], by_id[9905]], 0.0),
        ("pituitary", "rhythm", "core", "#F43F5E", 0.96, [by_id[9902]], 0.0),
    ]

    parts = [merge_and_pack(*s) for s in specs]
    payload = json.dumps(
        {
            "format": "delta-v-x10-delta-f-modules",
            "note": "Personal 5T MRI FastSurfer 0.7mm + T2 multi-module reconstruction.",
            "parts": parts,
        },
        separators=(",", ":"),
    ).encode("utf-8")
    gz = gzip.compress(payload, compresslevel=9)
    out_path = root / "assets/brain/human-brain-modules.json.gz"
    out_path.write_bytes(gz)
    print(f"Wrote {out_path} ({len(gz)/1024:.1f} KB gzipped from {len(payload)/1024:.1f} KB JSON)")


if __name__ == "__main__":
    main()
