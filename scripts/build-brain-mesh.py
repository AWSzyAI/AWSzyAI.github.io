"""Derive homepage display meshes from personal 5T FastSurfer segmentation.
Usage: python3 scripts/build-brain-mesh.py <fastsurfer_mri_dir>
Inputs: aparc.DKTatlas+aseg.deep.withCC.mgz (and optional cerebellum.CerebNet.nii.gz)
Outputs: assets/brain/human-brain.json, assets/brain/human-brain-lite.json
"""
import json
import math
import sys
from pathlib import Path

import nibabel as nib
import numpy as np
from scipy.sparse import coo_matrix


def extract_surface(mask_3d, affine, step=2, taubin_iters=6):
    if step > 1:
        m0 = mask_3d[::step, ::step, ::step]
        aff = affine.copy()
        aff[:3, :3] *= step
    else:
        m0 = mask_3d
        aff = affine
    coords = np.argwhere(m0)
    mn = coords.min(axis=0)
    mx = coords.max(axis=0) + 1
    m = np.pad(m0[mn[0]:mx[0], mn[1]:mx[1], mn[2]:mx[2]].astype(bool), 1, mode="constant", constant_values=False)

    quads = []
    for axis, sign in [(0, 1), (0, -1), (1, 1), (1, -1), (2, 1), (2, -1)]:
        if axis == 0 and sign == 1:
            idx = np.argwhere(m[:-1, :, :] & ~m[1:, :, :])
            if len(idx):
                x, y, z = idx[:, 0] + 1, idx[:, 1], idx[:, 2]
                quads.append(np.stack([np.stack([x, y, z], 1), np.stack([x, y + 1, z], 1), np.stack([x, y + 1, z + 1], 1), np.stack([x, y, z + 1], 1)], 1))
        elif axis == 0 and sign == -1:
            idx = np.argwhere(~m[:-1, :, :] & m[1:, :, :])
            if len(idx):
                x, y, z = idx[:, 0] + 1, idx[:, 1], idx[:, 2]
                quads.append(np.stack([np.stack([x, y, z], 1), np.stack([x, y, z + 1], 1), np.stack([x, y + 1, z + 1], 1), np.stack([x, y + 1, z], 1)], 1))
        elif axis == 1 and sign == 1:
            idx = np.argwhere(m[:, :-1, :] & ~m[:, 1:, :])
            if len(idx):
                x, y, z = idx[:, 0], idx[:, 1] + 1, idx[:, 2]
                quads.append(np.stack([np.stack([x, y, z], 1), np.stack([x, y, z + 1], 1), np.stack([x + 1, y, z + 1], 1), np.stack([x + 1, y, z], 1)], 1))
        elif axis == 1 and sign == -1:
            idx = np.argwhere(~m[:, :-1, :] & m[:, 1:, :])
            if len(idx):
                x, y, z = idx[:, 0], idx[:, 1] + 1, idx[:, 2]
                quads.append(np.stack([np.stack([x, y, z], 1), np.stack([x + 1, y, z], 1), np.stack([x + 1, y, z + 1], 1), np.stack([x, y, z + 1], 1)], 1))
        elif axis == 2 and sign == 1:
            idx = np.argwhere(m[:, :, :-1] & ~m[:, :, 1:])
            if len(idx):
                x, y, z = idx[:, 0], idx[:, 1], idx[:, 2] + 1
                quads.append(np.stack([np.stack([x, y, z], 1), np.stack([x + 1, y, z], 1), np.stack([x + 1, y + 1, z], 1), np.stack([x, y + 1, z], 1)], 1))
        elif axis == 2 and sign == -1:
            idx = np.argwhere(~m[:, :, :-1] & m[:, :, 1:])
            if len(idx):
                x, y, z = idx[:, 0], idx[:, 1], idx[:, 2] + 1
                quads.append(np.stack([np.stack([x, y, z], 1), np.stack([x, y + 1, z], 1), np.stack([x + 1, y + 1, z], 1), np.stack([x + 1, y, z], 1)], 1))

    all_q = np.concatenate(quads, axis=0)
    flat_v = all_q.reshape(-1, 3)
    keys = flat_v[:, 0].astype(np.int64) * 1000000 + flat_v[:, 1].astype(np.int64) * 1000 + flat_v[:, 2].astype(np.int64)
    uniq_keys, inv = np.unique(keys, return_inverse=True)
    vx = (uniq_keys // 1000000).astype(np.float32) - 1.5 + mn[0]
    vy = ((uniq_keys % 1000000) // 1000).astype(np.float32) - 1.5 + mn[1]
    vz = (uniq_keys % 1000).astype(np.float32) - 1.5 + mn[2]
    verts_vox = np.stack([vx, vy, vz], axis=1)
    q_idx = inv.reshape(-1, 4)
    tris = np.concatenate([q_idx[:, [0, 1, 2]], q_idx[:, [0, 2, 3]]], axis=0).astype(np.int32)
    verts = ((aff[:3, :3] @ verts_vox.T).T + aff[:3, 3]).astype(np.float32)

    n_v = len(verts)
    edges = np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]], axis=0)
    rows = np.concatenate([edges[:, 0], edges[:, 1]])
    cols = np.concatenate([edges[:, 1], edges[:, 0]])
    A = coo_matrix((np.ones(len(rows), dtype=np.float32), (rows, cols)), shape=(n_v, n_v)).tocsr()
    A.data[:] = 1.0
    deg = np.maximum(np.array(A.sum(axis=1)).ravel(), 1.0)
    for _ in range(taubin_iters):
        verts = verts + 0.50 * ((A @ verts) / deg[:, None] - verts)
        verts = verts - 0.53 * ((A @ verts) / deg[:, None] - verts)
    return verts, tris


def decimate_and_pack(name, verts, tris, cell, shift):
    verts = verts + shift
    buckets = {}
    mapping = []
    sums = []
    for v in verts.tolist():
        k = (math.floor(v[0] / cell), math.floor(v[1] / cell), math.floor(v[2] / cell))
        if k not in buckets:
            buckets[k] = len(sums)
            sums.append([0.0, 0.0, 0.0, 0])
        i = buckets[k]
        mapping.append(i)
        sums[i][0] += v[0]
        sums[i][1] += v[1]
        sums[i][2] += v[2]
        sums[i][3] += 1
    vs = [[s[0] / s[3], s[1] / s[3], s[2] / s[3]] for s in sums]
    fs = []
    seen = set()
    for a, b, c in tris.tolist():
        f = (mapping[a], mapping[b], mapping[c])
        if len(set(f)) != 3:
            continue
        k = tuple(sorted(f))
        if k in seen:
            continue
        seen.add(k)
        fs.append(f)

    assert len(vs) < 65536, f"{name} exceeds uint16 vertex limit: {len(vs)}"
    ns = [[0.0, 0.0, 0.0] for _ in vs]
    edges = set()
    for a, b, c in fs:
        u = [vs[b][j] - vs[a][j] for j in range(3)]
        v = [vs[c][j] - vs[a][j] for j in range(3)]
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        for i in (a, b, c):
            for j in range(3):
                ns[i][j] += n[j]
        for pair in ((a, b), (b, c), (c, a)):
            edges.add(tuple(sorted(pair)))
    normals = []
    for n in ns:
        length = math.sqrt(sum(x * x for x in n)) or 1.0
        normals.extend(round(x / length, 3) for x in n)

    print(f"{name:24s}: {len(vs):6d} verts, {len(fs):6d} faces, {len(edges):6d} edges")
    return {
        "name": name,
        "vertices": [round(x, 2) for v in vs for x in v],
        "normals": normals,
        "faces": [i for f in fs for i in f],
        "edges": [i for e in sorted(edges) for i in e],
    }


def make_lite(parts):
    lite_parts = []
    for p in parts:
        vs_q = [round(x * 10) for x in p["vertices"]]
        dv = []
        acc = [0, 0, 0]
        for i, val in enumerate(vs_q):
            c = i % 3
            dv.append(val - acc[c])
            acc[c] = val
        df = []
        last = 0
        for idx in p["faces"]:
            df.append(idx - last)
            last = idx
        lite_parts.append({"name": p["name"], "v": dv, "f": df})
    return {
        "format": "delta-v-x10-delta-f",
        "note": "Personal 5T MRI FastSurfer 0.7mm reconstruction; vertices in 0.1 mm delta-encoded per xyz; faces delta-encoded.",
        "parts": lite_parts,
    }


def main():
    mri_dir = Path(sys.argv[1])
    out_dir = Path(__file__).resolve().parents[1] / "assets" / "brain"
    seg_img = nib.as_closest_canonical(nib.load(mri_dir / "aparc.DKTatlas+aseg.deep.withCC.mgz"))
    seg = np.asarray(seg_img.dataobj, dtype=np.int32)
    aff = seg_img.affine

    # Align brain center to (0, -15, -2) expected by assets/brain-mesh.js
    whole_pts = np.argwhere((seg > 0)[::2, ::2, ::2]) * 2.0
    whole_ras = (aff[:3, :3] @ whole_pts.T).T + aff[:3, 3]
    brain_mean = whole_ras.mean(axis=0)
    shift = np.array([0.0, -15.0, -2.0], dtype=np.float32) - brain_mean.astype(np.float32)
    print("Brain RAS mean:", np.round(brain_mean, 2), "-> shift:", np.round(shift, 2))

    specs = [
        ("lh.pial", (seg == 2) | (seg == 4) | (seg == 5) | ((seg >= 1000) & (seg < 2000)), 2, 6, 3.0),
        ("rh.pial", (seg == 41) | (seg == 43) | (seg == 44) | ((seg >= 2000) & (seg < 3000)), 2, 6, 3.0),
        ("Brain-Stem", seg == 16, 2, 5, 1.8),
        ("Left-Amygdala", seg == 18, 1, 5, 1.3),
        ("Left-Cerebellum-Cortex", (seg == 8) | (seg == 7), 2, 5, 2.5),
        ("Left-Hippocampus", seg == 17, 1, 5, 1.4),
        ("Right-Amygdala", seg == 54, 1, 5, 1.3),
        ("Right-Cerebellum-Cortex", (seg == 47) | (seg == 46), 2, 5, 2.5),
        ("Right-Hippocampus", seg == 53, 1, 5, 1.4),
    ]

    parts = []
    for name, mask, step, iters, cell in specs:
        verts, tris = extract_surface(mask, aff, step=step, taubin_iters=iters)
        parts.append(decimate_and_pack(name, verts, tris, cell=cell, shift=shift))

    # Print anatomical label coordinates (shifted) for brain-mesh.js
    label_specs = [
        ("额叶 (lh superiorfrontal)", seg == 1028),
        ("颞叶 (lh middletemporal)", seg == 1015),
        ("杏仁核 (lh)", seg == 18),
        ("海马 (lh)", seg == 17),
        ("顶叶 (lh superiorparietal)", seg == 1029),
        ("枕叶 (lh lateraloccipital)", seg == 1011),
        ("小脑 (lh)", seg == 8),
        ("脑干", seg == 16),
    ]
    print("\nShifted RAS centroids for brain-mesh.js labels:")
    for lname, cond in label_specs:
        p = np.argwhere(cond)
        r = (aff[:3, :3] @ p.T).T + aff[:3, 3] + shift
        print(f"  {lname}: {np.round(r.mean(0), 1).tolist()}")

    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "human-brain.json").write_text(json.dumps(parts, separators=(",", ":")), encoding="utf-8")
    lite = make_lite(parts)
    (out_dir / "human-brain-lite.json").write_text(json.dumps(lite, separators=(",", ":")), encoding="utf-8")
    print("Wrote human-brain.json and human-brain-lite.json")


if __name__ == "__main__":
    main()
