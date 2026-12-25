/** What the checks need to know about one exported .glb file. */
import { statSync } from "node:fs";
import { getBounds, NodeIO, type Node, type Primitive } from "@gltf-transform/core";

export interface Measured {
  readonly bytes: number;
  readonly triangles: number;
  readonly min: readonly number[];
  readonly max: readonly number[];
  readonly animations: readonly string[];
}

// The numbers of glTF 2.0's mesh.primitive.mode.
const MODE = { triangles: 4, strip: 5, fan: 6 };

function trianglesOf(primitive: Primitive): number {
  const corners = (primitive.getIndices() ?? primitive.getAttribute("POSITION"))?.getCount() ?? 0;
  const mode = primitive.getMode();
  if (mode === MODE.triangles) return corners / 3;
  return mode === MODE.strip || mode === MODE.fan ? Math.max(0, corners - 2) : 0;
}

export async function measure(file: string): Promise<Measured> {
  const document = await new NodeIO().read(file);
  const root = document.getRoot();
  const scene = root.getDefaultScene() ?? root.listScenes()[0];
  if (scene === undefined) throw new Error(`${file}: no scene`);
  let triangles = 0;
  // Counted per node: a mesh used twice is drawn twice.
  scene.traverse((node: Node) => {
    for (const primitive of node.getMesh()?.listPrimitives() ?? []) triangles += trianglesOf(primitive);
  });
  const { min, max } = getBounds(scene);
  const animations = root.listAnimations().map((animation) => animation.getName());
  return { bytes: statSync(file).size, triangles, min, max, animations };
}
