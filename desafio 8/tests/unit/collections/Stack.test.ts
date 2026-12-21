import { describe, expect, it } from "vitest";
import { Stack } from "../../../src/collections/Stack.js";

describe("Stack", () => {
  it("nova pilha está vazia", () => {
    const stack = new Stack<number>();
    expect(stack.isEmpty()).toBe(true);
    expect(stack.size).toBe(0);
    expect(stack.peek()).toBeUndefined();
  });

  it("segue a ordem LIFO", () => {
    const stack = new Stack<string>();
    stack.push("a");
    stack.push("b");
    stack.push("c");
    expect(stack.pop()).toBe("c");
    expect(stack.pop()).toBe("b");
    expect(stack.pop()).toBe("a");
    expect(stack.isEmpty()).toBe(true);
  });

  it("peek devolve o topo sem remover", () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    expect(stack.peek()).toBe(2);
    expect(stack.peek()).toBe(2);
    expect(stack.size).toBe(2);
  });

  it("pop em pilha vazia devolve undefined", () => {
    const stack = new Stack<number>();
    expect(stack.pop()).toBeUndefined();
    expect(stack.size).toBe(0);
  });
});
