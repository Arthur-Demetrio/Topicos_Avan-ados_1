/**
 * Cache genérico de consultas.
 * Presença é verificada por `has`, nunca pela veracidade de `get`:
 * valores como `0`, `""` ou `false` são resultados válidos armazenados.
 */
export class QueryCache<K, V> {
  #entries = new Map<K, V>();

  has(key: K): boolean {
    return this.#entries.has(key);
  }

  get(key: K): V | undefined {
    return this.#entries.get(key);
  }

  set(key: K, value: V): void {
    this.#entries.set(key, value);
  }

  /** Remove uma entrada; `true` se ela existia. */
  invalidate(key: K): boolean {
    return this.#entries.delete(key);
  }

  clear(): void {
    this.#entries.clear();
  }

  get size(): number {
    return this.#entries.size;
  }
}
