/** What the checks need to know about one exported .glb file. */
import { statSync } from "node:fs";
import { getBounds, NodeIO, type Document, type Node, type Primitive } from "@gltf-transform/core";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";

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

export async function kitIO(): Promise<NodeIO> {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  return new NodeIO().registerExtensions([EXTMeshoptCompression]).registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });
}

export async function measure(file: string): Promise<Measured> {
  const io = await kitIO();
  return measureDocument(await io.read(file), statSync(file).size);
}

export function measureDocument(document: Document, bytes: number): Measured {
  const root = document.getRoot();
  const scene = root.getDefaultScene() ?? root.listScenes()[0];
  if (scene === undefined) throw new Error("No scene in the model.");
  let triangles = 0;
  // Counted per node: a mesh used twice is drawn twice.
  scene.traverse((node: Node) => {
    for (const primitive of node.getMesh()?.listPrimitives() ?? []) triangles += trianglesOf(primitive);
  });
  const { min, max } = getBounds(scene);
  const animations = root.listAnimations().map((animation) => animation.getName());
  return { bytes, triangles, min, max, animations };
}
