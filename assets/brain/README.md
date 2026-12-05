# Human brain display geometry (Personal 5T MRI)

Source: **My Own 5T Brain · Ultra-High-Field Personal MRI**, reconstructed from 0.7 mm isotropic T1/T2 MRI using FastSurfer (`aparc.DKTatlas+aseg.deep.withCC.mgz`).

`human-brain.json` and `surface.svg` are decimated, Taubin-smoothed surface meshes extracted from the personal 5T FastSurfer segmentation. Coordinates retain RAS orientation in millimeters, centered at `(0, -15, -2)` for homepage WebGL framing. Meshes include both cortical hemispheres (`lh.pial`, `rh.pial`), both cerebellar cortices, brainstem, hippocampi, and amygdalae.

`human-brain-lite.json` is the file the homepage loads: the same geometry with vertices stored as delta-encoded integers in 0.1 mm and delta-encoded face indices; `assets/brain-mesh.js` rebuilds normals and wire edges in the browser.

Rebuild homepage meshes: `python3 scripts/build-brain-mesh.py <fastsurfer_mri_dir>`
Rebuild static SVG fallback: `python3 scripts/build-brain-fallback.py`
Rebuild 3D atlas assets (`assets/brain-atlas/`): `python3 scripts/build-brain-atlas-assets.py <source_fusion_html>`

The activity animation on the homepage is procedural, not recorded experimental activity. Mesh edges describe surface topology, not measured neuronal connections.

`card-mri.png` is a transparent still rendered from `human-brain-lite.json` by the homepage `BrainMesh` renderer (exterior surface view, fixed camera) for `card.html`.
