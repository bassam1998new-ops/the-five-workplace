# Office kit standard

Binding for every item of the kit (#37). The pipeline is [SPEC.md](../../docs/SPEC.md) section 7a.

## Space

- 1 Blender unit is 1 m. The grid is 0.5 m.
- A footprint is whole cells, written `[x, z]` in glTF axes.
- The origin is at the footprint centre, at floor height 0. Nothing reaches below the floor or past the footprint (2 cm tolerance).
- Blender -Y forward exports to glTF +Z forward.
- Walls: a segment is 1.0 m long, 0.10 m thick and 2.40 m high. The low cutaway wall is 0.90 m high, so the camera looks over it.
- Wall items share their wall's cells. Their back sits on the wall face, 0.05 m in front of the origin line.
- The door leaf has one animation, `open`: 0.4 s, 0 to 90 degrees.

## Look

- Stylised low-poly, soft bevels (0.01 to 0.02 m), flat pastel colours. No photo textures, nothing downloaded.
- Ambient occlusion is baked into vertex colours, so the kit has no textures. An item that one day needs a texture uses one 1K atlas at most, and the KTX2 step comes with it.
- Materials are glTF metallic-roughness only, with no shader nodes glTF cannot export.
- Only the meshes in the collection `EXPORT` are exported.

## Colours

| Name | Value |
| --- | --- |
| butter | `#F6D06A` |
| lime | `#D5E39C` |
| coral | `#E8574B` |
| cloud | `#E6E5DF` |
| peach | `#F5CBB6` |
| lilac | `#D3CDF6` |
| sky | `#C3D9F1` |
| mint | `#CBE9D3` |
| ink | `#111111` |
| paper | `#FFFFFF` |
| wood light | `#C9A27A` |
| wood dark | `#A97E58` |
| grey light | `#B9B9B4` |
| grey mid | `#8C8C87` |
| grey dark | `#55554F` |

## Names and files

A key is `kit_<group>_<name>_v<n>`, and the group in the key is the group in the catalogue.

| File | What it is |
| --- | --- |
| `kit/catalogue.json` | Every item, checked by `kit/catalogue.schema.json` |
| `tools/blender/items/<key>.py` | Builds the item; the only source of its shape |
| `tools/blender/kit_common.py` | What the item scripts share |
| `src/kit/<key>.blend` | Written by the item script |
| `src/export/<key>.glb` | The raw export |
| `src/export/export-lock.json` | The Blender version and the hashes of the item script, `kit_common.py` and the `.glb` |

For a generated kit item, commit its script and export lock. GitHub builds the editable `src/kit/*.blend` and raw `.glb` twice and checks the export hashes. The `office-kit` artifact contains the generated files. A saved `.blend` differs on every save, so the lock holds no hash of it.

For artwork edited by hand, keep the original under `src/art/` with Git LFS. If you start by editing a generated model, save it there under a new name before the next build. Only check out those originals when editing them. Exported models stay out of Git.

## Budgets

An item is at most 40,000 triangles and 1,048,576 bytes. `tri_budget` and `byte_budget` in the catalogue can only lower that. The glass wall takes 2 % of the scene budget: 3,000 triangles and 62,914 bytes.

## Previews

An orthographic camera, turned 45 degrees and looking 30 degrees down. It is the prototype's own projection: `.world.iso` in `prototype/project/Main.dc.html` draws the floor with `scale(1,.5) rotate(45deg)`, a 2:1 floor, and sin 30 degrees is 0.5.

The `office-kit-previews` artifact of the `wp-kit` workflow contains a 512 × 512 PNG for each item and a contact sheet in catalogue order. Each floor also has a `-3x3.png` picture. The nine copies sit exactly one catalogue footprint apart so repeated edges, gaps and bevels are visible. Review both views before accepting a floor.

## Checks

- `pnpm office:kit:lint` compares the catalogue, the scripts, the built files and the lock, and measures each raw `.glb` against its footprint.
- `pnpm office:kit:budget <folder>` measures each catalogue item's `.glb` in that folder against its budgets.
- `pnpm office:kit:build` checks the raw models with the Khronos validator, compresses geometry with Meshopt, decodes it and validates the expanded geometry. It reports triangles, packed bytes, errors and warnings. The generated files in `build/kit/` require a Meshopt decoder. Use the results only after the entire build passes.
