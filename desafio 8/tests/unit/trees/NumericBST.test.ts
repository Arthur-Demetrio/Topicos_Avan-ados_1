import { describe, expect, it } from "vitest";
import { NumericBST } from "../../../src/trees/NumericBST.js";

describe("NumericBST", () => {
  it("árvore vazia tem altura -1 e percurso vazio", () => {
    const tree = new NumericBST();
    expect(tree.height()).toBe(-1);
    expect(tree.inOrder()).toEqual([]);
    expect(tree.size).toBe(0);
  });

  it("árvore com uma folha tem altura 0", () => {
    const tree = new NumericBST();
    tree.insert(10);
    expect(tree.height()).toBe(0);
  });

  it("inOrder devolve valores ordenados", () => {
    const tree = new NumericBST();
    for (const v of [50, 30, 70, 20, 40, 60, 80]) tree.insert(v);
    expect(tree.inOrder()).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(tree.height()).toBe(2);
  });

  it("duplicata devolve false e não altera a árvore", () => {
    const tree = new NumericBST();
    expect(tree.insert(2026001)).toBe(true);
    expect(tree.insert(2026001)).toBe(false);
    expect(tree.size).toBe(1);
    expect(tree.inOrder()).toEqual([2026001]);
  });

  it("inserção crescente degenera (não balanceada): altura n - 1, sem estouro de pilha", () => {
    const tree = new NumericBST();
    const n = 20_000;
    for (let i = 0; i < n; i += 1) tree.insert(i);
    expect(tree.height()).toBe(n - 1);
    expect(tree.inOrder()).toHaveLength(n);
  });

  it("contains localiza presentes e ausentes", () => {
    const tree = new NumericBST();
    tree.insert(5);
    tree.insert(3);
    expect(tree.contains(3)).toBe(true);
    expect(tree.contains(4)).toBe(false);
  });

  it("rejeita NaN com RangeError", () => {
    const tree = new NumericBST();
    expect(() => tree.insert(Number.NaN)).toThrow(RangeError);
    expect(tree.size).toBe(0);
  });
});
