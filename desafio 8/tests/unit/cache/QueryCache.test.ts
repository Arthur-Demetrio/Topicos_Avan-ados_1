import { describe, expect, it } from "vitest";
import { QueryCache } from "../../../src/cache/QueryCache.js";

describe("QueryCache", () => {
  it("armazena e recupera", () => {
    const cache = new QueryCache<string, number>();
    cache.set("TADS", 2);
    expect(cache.has("TADS")).toBe(true);
    expect(cache.get("TADS")).toBe(2);
  });

  it("invalida uma entrada sem afetar as demais", () => {
    const cache = new QueryCache<string, number>();
    cache.set("TADS", 2);
    cache.set("REDES", 1);
    expect(cache.invalidate("TADS")).toBe(true);
    expect(cache.has("TADS")).toBe(false);
    expect(cache.get("TADS")).toBeUndefined();
    expect(cache.has("REDES")).toBe(true);
    expect(cache.invalidate("TADS")).toBe(false);
  });

  it("resultado zero é armazenado com a chave presente", () => {
    const cache = new QueryCache<string, number>();
    cache.set("REDES", 0);
    expect(cache.has("REDES")).toBe(true);
    expect(cache.get("REDES")).toBe(0);
  });
});
