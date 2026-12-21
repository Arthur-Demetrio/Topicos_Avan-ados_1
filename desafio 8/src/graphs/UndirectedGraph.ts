import { Queue } from "../collections/Queue.js";

/**
 * Grafo não dirigido e não ponderado com lista de adjacência `Map<string, Set<string>>`.
 * O `Set` garante que arestas repetidas não dupliquem vizinhos.
 */
export class UndirectedGraph {
  #adjacency = new Map<string, Set<string>>();

  /** Adiciona o vértice; `false` se ele já existia. */
  addVertex(vertex: string): boolean {
    if (this.#adjacency.has(vertex)) {
      return false;
    }
    this.#adjacency.set(vertex, new Set());
    return true;
  }

  /**
   * Adiciona a aresta nos dois sentidos, criando vértices ausentes.
   * @throws RangeError para laços (vértice ligado a si mesmo).
   */
  addEdge(a: string, b: string): void {
    if (a === b) {
      throw new RangeError(`Laço não suportado no vértice ${a}`);
    }
    this.addVertex(a);
    this.addVertex(b);
    this.#adjacency.get(a)?.add(b);
    this.#adjacency.get(b)?.add(a);
  }

  hasVertex(vertex: string): boolean {
    return this.#adjacency.has(vertex);
  }

  hasEdge(a: string, b: string): boolean {
    return this.#adjacency.get(a)?.has(b) ?? false;
  }

  /** Cópia dos vizinhos; vértice inexistente devolve `[]`. A ordem não faz parte do contrato. */
  neighbors(vertex: string): string[] {
    return [...(this.#adjacency.get(vertex) ?? [])];
  }

  vertices(): string[] {
    return [...this.#adjacency.keys()];
  }

  get vertexCount(): number {
    return this.#adjacency.size;
  }

  get edgeCount(): number {
    let degreeSum = 0;
    for (const neighbors of this.#adjacency.values()) {
      degreeSum += neighbors.size;
    }
    return degreeSum / 2;
  }

  /**
   * Caminho mínimo em número de arestas via BFS (fila eficiente + conjunto de visitados).
   *
   * Contrato: devolve `null` se algum vértice não existir ou se não houver rota;
   * `[origem]` quando origem e destino são o mesmo vértice existente.
   * Entre caminhos mínimos alternativos, nenhum desempate é garantido.
   */
  shortestUnweightedPath(origin: string, destination: string): string[] | null {
    if (!this.hasVertex(origin) || !this.hasVertex(destination)) {
      return null;
    }
    if (origin === destination) {
      return [origin];
    }

    const visited = new Set<string>([origin]);
    const previous = new Map<string, string>();
    const frontier = new Queue<string>();
    frontier.enqueue(origin);

    for (let current = frontier.dequeue(); current !== undefined; current = frontier.dequeue()) {
      for (const neighbor of this.#adjacency.get(current) ?? []) {
        if (visited.has(neighbor)) {
          continue;
        }
        visited.add(neighbor);
        previous.set(neighbor, current);
        if (neighbor === destination) {
          return this.#rebuildPath(previous, origin, destination);
        }
        frontier.enqueue(neighbor);
      }
    }
    return null;
  }

  #rebuildPath(previous: Map<string, string>, origin: string, destination: string): string[] {
    const path = [destination];
    let step = destination;
    while (step !== origin) {
      step = previous.get(step) as string;
      path.push(step);
    }
    return path.reverse();
  }
}
