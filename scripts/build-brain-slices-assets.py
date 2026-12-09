"""Build 160^3 AC-PC aligned 2D slice label volume and lightweight metadata for brain-slices.html.

Usage:
  python scripts/build-brain-slices-assets.py \
    --seg <path/to/aparc.DKTatlas+aseg.deep.withCC.mgz> \
    --hyp <path/to/hypothalamus.HypVINN.nii.gz> \
    --acpc <path/to/acpc_transform.json>

Outputs (in assets/brain-atlas/):
  label-volume-160.raw.gz   160x160x160 uint8 C-order label indices (0=bg, 1..N=region index)
  slices-meta.json.gz       Lightweight region metadata, anatomical tree, anchor spheres, and volMeta
"""
import argparse
import gzip
import json
from pathlib import Path

import nibabel as nib
import numpy as np
from scipy.ndimage import affine_transform, binary_fill_holes
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components


HYP_GROUPS = {
    9901: [973],                                         # Pineal
    9902: [974, 975],                                    # Pituitary & stalk
    9903: [961, 962, 964, 965, 967, 968],                # Intracranial optic nerve/chiasm/tract
    9904: [976, 977, 978, 979, 980, 981, 982, 983, 984], # Hypothalamus core
    9905: [963, 966],                                    # Mammillary bodies
    9906: [969, 971, 972],                               # Fornix & anterior commissure
}


def voxelize_mesh_surface(verts, tris, vol_min, step, dims, fill_interior=False):
    """Rasterize a triangle mesh (in AC-PC mm) into a boolean 3D grid of shape `dims`."""
    nx, ny, nz = dims
    v = np.asarray(verts, dtype=np.float64).reshape(-1, 3)
    t = np.asarray(tris, dtype=np.int32).reshape(-1, 3)
    mask = np.zeros(dims, dtype=bool)
    if len(v) == 0 or len(t) == 0:
        return mask

    # Convert vertices to grid coordinates
    g = (v - np.asarray(vol_min, dtype=np.float64)) / step

    # Sample triangle vertices, edge midpoints, centroids, and dense barycentric grid for larger triangles
    p0, p1, p2 = g[t[:, 0]], g[t[:, 1]], g[t[:, 2]]
    samples = [p0, p1, p2, 0.5 * (p0 + p1), 0.5 * (p1 + p2), 0.5 * (p2 + p0), (p0 + p1 + p2) / 3.0]
    for a, b in ((0.25, 0.25), (0.5, 0.25), (0.25, 0.5), (0.15, 0.7), (0.7, 0.15), (0.15, 0.15)):
        c = 1.0 - a - b
        samples.append(a * p0 + b * p1 + c * p2)
    pts = np.vstack(samples)
    ijk = np.rint(pts).astype(np.int32)
    valid = (
        (ijk[:, 0] >= 0) & (ijk[:, 0] < nx) &
        (ijk[:, 1] >= 0) & (ijk[:, 1] < ny) &
        (ijk[:, 2] >= 0) & (ijk[:, 2] < nz)
    )
    ijk = ijk[valid]
    mask[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = True

    if fill_interior:
        # Fill interior along 3D and per-slice to handle thin/nearly-closed eyeball meshes
        mask = binary_fill_holes(mask)
        for z in range(nz):
            if mask[:, :, z].any():
                mask[:, :, z] = binary_fill_holes(mask[:, :, z])
        for y in range(ny):
            if mask[:, y, :].any():
                mask[:, y, :] = binary_fill_holes(mask[:, y, :])
    return mask


def extract_anchor_spheres(verts, tris):
    """Split a micro-nucleus anchor mesh into its connected sphere components."""
    v = np.asarray(verts, dtype=np.float64).reshape(-1, 3)
    t = np.asarray(tris, dtype=np.int32).reshape(-1, 3)
    if len(v) == 0 or len(t) == 0:
        return []
    edges = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]], axis=0)
    adj = coo_matrix((np.ones(len(edges)), (edges[:, 0], edges[:, 1])), shape=(len(v), len(v)))
    n_comp, comp_labels = connected_components(adj, directed=False)
    spheres = []
    for ci in range(n_comp):
        pts = v[comp_labels == ci]
        ctr = pts.mean(axis=0)
        rad = float(np.linalg.norm(pts - ctr, axis=1).mean())
        spheres.append({
            "c": [round(float(ctr[0]), 2), round(float(ctr[1]), 2), round(float(ctr[2]), 2)],
            "r": round(rad, 2),
        })
    return spheres


def main():
    parser = argparse.ArgumentParser(description="Build 160^3 2D slice label volume and metadata")
    parser.add_argument("--seg", required=True, help="Path to FastSurfer aparc.DKTatlas+aseg.deep.withCC.mgz")
    parser.add_argument("--hyp", required=True, help="Path to FastSurfer hypothalamus.HypVINN.nii.gz")
    parser.add_argument("--acpc", required=True, help="Path to acpc_transform.json")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parents[1]
    out_dir = repo_root / "assets" / "brain-atlas"
    atlas_path = out_dir / "atlas-data.json.gz"

    atlas = json.loads(gzip.decompress(atlas_path.read_bytes()).decode("utf-8"))
    meshes = atlas["meshes"]
    tree = atlas["tree"]
    vol_meta = atlas["volMeta"]

    dims = tuple(vol_meta["dims"])
    nx, ny, nz = dims
    vmin = vol_meta["min"]
    vmax = vol_meta["max"]
    step_mm = (vmax[0] - vmin[0]) / (nx - 1)
    half_span = (nx - 1) * step_mm / 2.0

    acpc = json.loads(Path(args.acpc).read_text(encoding="utf-8"))
    center_mm = np.array(acpc["center_mm"], dtype=np.float64)
    R_acpc = np.array(acpc["R_acpc"], dtype=np.float64)

    M_grid_to_ras = np.eye(4, dtype=np.float64)
    M_grid_to_ras[:3, :3] = R_acpc.T * step_mm
    M_grid_to_ras[:3, 3] = center_mm - R_acpc.T @ np.array([half_span, half_span, half_span])

    print("Loading FastSurfer segmentation volumes...")
    seg_img = nib.as_closest_canonical(nib.load(args.seg))
    seg = np.asarray(seg_img.dataobj, dtype=np.int32)
    M_grid_to_seg = np.linalg.inv(seg_img.affine) @ M_grid_to_ras
    seg_ds = affine_transform(
        seg, M_grid_to_seg[:3, :3], offset=M_grid_to_seg[:3, 3],
        output_shape=dims, order=0, mode="constant", cval=0,
    )

    hyp_img = nib.as_closest_canonical(nib.load(args.hyp))
    hyp = np.asarray(hyp_img.dataobj, dtype=np.int32)
    M_grid_to_hyp = np.linalg.inv(hyp_img.affine) @ M_grid_to_ras
    hyp_ds = affine_transform(
        hyp, M_grid_to_hyp[:3, :3], offset=M_grid_to_hyp[:3, 3],
        output_shape=dims, order=0, mode="constant", cval=0,
    )

    assert len(meshes) <= 254, "uint8 label volume supports up to 254 structures"
    id_to_idx = {m["id"]: i + 1 for i, m in enumerate(meshes)}
    lbl = np.zeros(dims, dtype=np.uint8)

    # 1. FastSurfer DKT+aseg regions
    for sid in np.unique(seg_ds):
        s_int = int(sid)
        if s_int in id_to_idx:
            lbl[seg_ds == sid] = id_to_idx[s_int]

    # 2. HypVINN 0.7mm sub-structures (pineal, pituitary, optic chiasm/tract, hypothalamus, mammillary, fornix)
    for gid, gids in HYP_GROUPS.items():
        if gid in id_to_idx:
            lbl[np.isin(hyp_ds, gids)] = id_to_idx[gid]

    # 3. Voxelize orbital visual structures (9910 eyeballs -> 9912 orbital optic nerves -> 9911 retina cup)
    mesh_by_id = {m["id"]: m for m in meshes}
    if 9910 in mesh_by_id:
        m_eye = voxelize_mesh_surface(mesh_by_id[9910]["verts"], mesh_by_id[9910]["tris"], vmin, step_mm, dims, fill_interior=True)
        lbl[(lbl == 0) & m_eye] = id_to_idx[9910]
    if 9912 in mesh_by_id:
        m_on = voxelize_mesh_surface(mesh_by_id[9912]["verts"], mesh_by_id[9912]["tris"], vmin, step_mm, dims, fill_interior=True)
        lbl[(lbl == 0) & m_on] = id_to_idx[9912]
    if 9911 in mesh_by_id:
        m_ret = voxelize_mesh_surface(mesh_by_id[9911]["verts"], mesh_by_id[9911]["tris"], vmin, step_mm, dims, fill_interior=False)
        idx_eye = id_to_idx.get(9910, 255)
        lbl[((lbl == 0) | (lbl == idx_eye)) & m_ret] = id_to_idx[9911]

    # Compute voxel counts and brain bounding box
    counts = np.bincount(lbl.ravel(), minlength=len(meshes) + 1)
    nz_coords = np.argwhere(lbl > 0)
    pad = 8
    bbox = {
        "x": [max(0, int(nz_coords[:, 0].min()) - pad), min(nx - 1, int(nz_coords[:, 0].max()) + pad)],
        "y": [max(0, int(nz_coords[:, 1].min()) - pad), min(ny - 1, int(nz_coords[:, 1].max()) + pad)],
        "z": [max(0, int(nz_coords[:, 2].min()) - pad), min(nz - 1, int(nz_coords[:, 2].max()) + pad)],
    }

    # Build lightweight region metadata (no verts/tris)
    regions_meta = []
    for i, m in enumerate(meshes):
        idx = i + 1
        entry = {
            "idx": idx,
            "id": m["id"],
            "en": m["en"],
            "cn": m["cn"],
            "branch": m["branch"],
            "hemi": m["hemi"],
            "isCtx": bool(m.get("isCtx", False)),
            "vol": m["vol"],
            "note": m["note"],
            "color": m["color"],
            "opacity": m["opacity"],
            "defOn": bool(m.get("defOn", True)),
            "center": m["center"],
            "voxels": int(counts[idx]),
        }
        if m.get("isAnchor"):
            entry["isAnchor"] = True
        if m["id"] >= 9951:
            entry["spheres"] = extract_anchor_spheres(m["verts"], m["tris"])
        regions_meta.append(entry)

    # Save compressed label volume
    lbl_gz = gzip.compress(lbl.tobytes(order="C"), compresslevel=9)
    lbl_out = out_dir / "label-volume-160.raw.gz"
    lbl_out.write_bytes(lbl_gz)

    # Save compressed metadata
    meta_payload = json.dumps(
        {
            "volMeta": {**vol_meta, "step": round(step_mm, 4), "bbox": bbox},
            "tree": tree,
            "regions": regions_meta,
        },
        separators=(",", ":"),
        ensure_ascii=False,
    ).encode("utf-8")
    meta_gz = gzip.compress(meta_payload, compresslevel=9)
    meta_out = out_dir / "slices-meta.json.gz"
    meta_out.write_bytes(meta_gz)

    vox_regions = sum(1 for r in regions_meta if r["voxels"] > 0)
    sph_regions = sum(1 for r in regions_meta if r.get("spheres"))
    missing = [r["en"] for r in regions_meta if r["voxels"] == 0 and not r.get("spheres")]
    print(f"Wrote {lbl_out.name}: {len(lbl_gz)/1024:.1f} KB (unique voxel regions={vox_regions}, anchor sphere regions={sph_regions})")
    print(f"Wrote {meta_out.name}: {len(meta_gz)/1024:.1f} KB (from {len(meta_payload)/1024:.1f} KB JSON)")
    print(f"Brain label bbox (with pad={pad}): {bbox}")
    if missing:
        print("WARNING: regions with 0 voxels and no spheres:", missing)
    else:
        print("All 114 structures verified present (voxelized or anchor spheres)!")


if __name__ == "__main__":
    main()
