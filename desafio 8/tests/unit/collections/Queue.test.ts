import { describe, expect, it } from "vitest";
import { Queue } from "../../../src/collections/Queue.js";

describe("Queue", () => {
  it("nova fila está vazia", () => {
    const queue = new Queue<number>();
    expect(queue.isEmpty()).toBe(true);
    expect(queue.size).toBe(0);
    expect(queue.front()).toBeUndefined();
  });

  it("segue a ordem FIFO", () => {
    const queue = new Queue<number>();
    queue.enqueue(101);
    queue.enqueue(102);
    queue.enqueue(103);
    expect(queue.dequeue()).toBe(101);
    expect(queue.dequeue()).toBe(102);
    expect(queue.dequeue()).toBe(103);
  });

  it("front devolve o primeiro sem remover", () => {
    const queue = new Queue<string>();
    queue.enqueue("x");
    queue.enqueue("y");
    expect(queue.front()).toBe("x");
    expect(queue.front()).toBe("x");
    expect(queue.size).toBe(2);
  });

  it("dequeue em fila vazia devolve undefined", () => {
    const queue = new Queue<number>();
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.size).toBe(0);
  });

  it("mantém FIFO com operações intercaladas e pode ser reutilizada após esvaziar", () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    expect(queue.dequeue()).toBe(1);
    queue.enqueue(3);
    expect(queue.dequeue()).toBe(2);
    expect(queue.dequeue()).toBe(3);
    expect(queue.dequeue()).toBeUndefined();

    // Reutilização após esvaziar.
    queue.enqueue(4);
    queue.enqueue(5);
    expect(queue.size).toBe(2);
    expect(queue.toArray()).toEqual([4, 5]);
    expect(queue.dequeue()).toBe(4);
    expect(queue.front()).toBe(5);
  });

  it("não usa Array.prototype.shift", () => {
    const original = Array.prototype.shift;
    let calls = 0;
    Array.prototype.shift = function (this: unknown[]) {
      calls += 1;
      return original.call(this);
    };
    try {
      const queue = new Queue<number>();
      for (let i = 0; i < 100; i += 1) queue.enqueue(i);
      for (let i = 0; i < 100; i += 1) queue.dequeue();
    } finally {
      Array.prototype.shift = original;
    }
    expect(calls).toBe(0);
  });
});
