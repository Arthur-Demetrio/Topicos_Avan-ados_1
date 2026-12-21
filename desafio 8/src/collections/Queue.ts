/**
 * Fila genérica (FIFO) com índices de início e fim sobre um Map.
 * `enqueue`, `dequeue` e `front` são O(1): não usa `Array.prototype.shift()`,
 * que é O(n) por reindexar o array.
 */
export class Queue<T> {
  #items = new Map<number, T>();
  #head = 0;
  #tail = 0;

  enqueue(item: T): void {
    this.#items.set(this.#tail, item);
    this.#tail += 1;
  }

  /** Remove e devolve o primeiro; `undefined` se vazia. */
  dequeue(): T | undefined {
    if (this.isEmpty()) {
      return undefined;
    }
    const item = this.#items.get(this.#head) as T;
    this.#items.delete(this.#head);
    this.#head += 1;
    if (this.#head === this.#tail) {
      // Fila esvaziou: reinicia os índices para reutilização.
      this.#head = 0;
      this.#tail = 0;
    }
    return item;
  }

  /** Devolve o primeiro sem remover; `undefined` se vazia. */
  front(): T | undefined {
    return this.isEmpty() ? undefined : this.#items.get(this.#head);
  }

  get size(): number {
    return this.#tail - this.#head;
  }

  isEmpty(): boolean {
    return this.size === 0;
  }

  /** Cópia do primeiro ao último. */
  toArray(): T[] {
    const result: T[] = [];
    for (let i = this.#head; i < this.#tail; i += 1) {
      result.push(this.#items.get(i) as T);
    }
    return result;
  }
}
