/** Pilha genérica (LIFO) sobre array: push/pop no fim são O(1) amortizado. */
export class Stack<T> {
  #items: T[] = [];

  push(item: T): void {
    this.#items.push(item);
  }

  /** Remove e devolve o topo; `undefined` se vazia. */
  pop(): T | undefined {
    return this.#items.pop();
  }

  /** Devolve o topo sem remover; `undefined` se vazia. */
  peek(): T | undefined {
    return this.#items[this.#items.length - 1];
  }

  get size(): number {
    return this.#items.length;
  }

  isEmpty(): boolean {
    return this.#items.length === 0;
  }

  /** Cópia da base para o topo. */
  toArray(): T[] {
    return [...this.#items];
  }
}
