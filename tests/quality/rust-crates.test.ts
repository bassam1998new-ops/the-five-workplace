import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { rust, rustCrates } from "../../scripts/quality/steps/rust.ts";

const WORKSPACE = '[workspace]\nmembers = ["crates/*", "web/office-web"]\n';
const crate = (name: string, lints = "[lints]\nworkspace = true\n"): string =>
  `[package]\nname = "${name}"\n\n${lints}`;

let root: string;

async function write(path: string, text: string): Promise<void> {
  await mkdir(dirname(join(root, path)), { recursive: true });
  await writeFile(join(root, path), text);
}

async function addCrate(folder: string, manifest: string): Promise<void> {
  await write(`engine/${folder}/Cargo.toml`, manifest);
  await write(`engine/${folder}/src/lib.rs`, "//! A crate.\n");
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "wp-rust-crates-"));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("the crates the Rust check covers", () => {
  it("finds every workspace member with source, also outside crates/", async () => {
    await write("engine/Cargo.toml", WORKSPACE);
    await addCrate("crates/office-client", crate("office-client"));
    await addCrate("web/office-web", crate("office-web"));
    await write("engine/crates/empty/Cargo.toml", crate("empty"));

    const names = (await rustCrates(root)).map((found) => found.name);

    expect(names).toEqual(["office-client", "office-web"]);
  });

  it("finds none without a workspace", async () => {
    expect(await rustCrates(root)).toEqual([]);
  });

  it("fails a member outside crates/ that skips the workspace lints", async () => {
    await write("engine/Cargo.toml", WORKSPACE);
    await addCrate("crates/office-client", crate("office-client"));
    await addCrate("web/office-web", crate("office-web", ""));

    const outcome = await rust({ root, files: null, withFixtures: false, rustTools: [] });

    expect(outcome.problems).toEqual([
      "engine/web/office-web/Cargo.toml: add [lints] workspace = true so the workspace lints apply",
    ]);
  });
});
