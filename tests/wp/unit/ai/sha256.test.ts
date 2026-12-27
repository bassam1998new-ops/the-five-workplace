import { describe, expect, it } from "vitest";
import { sha256Hex } from "../../../../lib/wp/ai/domain/sha256";

describe("sha256Hex", () => {
  it.each([
    ["", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"],
    ["abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
    [
      "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq",
      "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
    ],
    ["مرحبا بالعالم", "9262a0a791605071a500c1a15bef2d5efcc6c8f198567105e9ab364811377e9f"],
  ])("hashes %o like standard SHA-256", (input, expected) => {
    expect(sha256Hex(input)).toBe(expected);
  });

  it("hashes bytes without decoding them", () => {
    expect(sha256Hex(new Uint8Array([0x61, 0x62, 0x63]))).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});
