import { describe, expect, it } from "vitest";
import { connect, tlsFor } from "../../../../scripts/wp/migrate/database";

const address = (host: string, query = "") => `postgres://someone:hidden@${host}:5432/app${query}`;

describe("the connection to the database", () => {
  it.each(["localhost", "127.0.0.1"])("leaves %s as the address says", (host) => {
    expect(tlsFor(address(host, "?sslmode=disable"))).toEqual({});
  });

  it.each([
    ["", "require"],
    ["?sslmode=prefer", "require"],
    ["?sslmode=allow", "require"],
    ["?sslmode=verify-ca", "verify-full"],
    ["?sslmode=verify-full", "verify-full"],
    ["?sslrootcert=system", "verify-full"],
  ])("uses TLS for another machine with %j", (query, ssl) => {
    expect(tlsFor(address("db.example.invalid", query))).toEqual({ ssl });
  });

  it.each(["?sslmode=disable", "?ssl=false", "?sslmode=require&ssl=disable"])("refuses %s", (query) => {
    expect(() => tlsFor(address("db.example.invalid", query))).toThrow("cannot be switched off");
  });

  it.each(["", "hidden", "https://db.example.invalid", "postgres:///app", address("a.invalid,b")])(
    "refuses the address %j without repeating it",
    (bad) => {
      expect(() => connect(bad)).toThrow(/^The database address must be .*, with one host$/u);
    },
  );

  it("prints a code and no address when the host does not exist", async () => {
    const database = connect(address("no-such-host.invalid"));
    const failure = await database.history().then(String, String);
    await database.close();

    expect(failure).toMatch(/connection failed \(code (ENOTFOUND|EAI_AGAIN)\)/u);
    expect(failure).not.toMatch(/no-such-host|someone|hidden|5432/u);
  });
});
