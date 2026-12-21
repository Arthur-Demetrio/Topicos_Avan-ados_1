import { describe, expect, it } from "vitest";
import { CAMPUS_SECTORS, createCampusGraph } from "../../../src/graphs/campusGraph.js";
import { UndirectedGraph } from "../../../src/graphs/UndirectedGraph.js";

/** Verifica que o caminho é contínuo: cada par consecutivo é uma aresta. */
function expectContiguous(graph: UndirectedGraph, path: string[]): void {
  for (let i = 1; i < path.length; i += 1) {
    expect(graph.hasEdge(path[i - 1] as string, path[i] as string)).toBe(true);
  }
}

describe("UndirectedGraph", () => {
  it("aresta duplicada não duplica vizinhos e é simétrica", () => {
    const graph = new UndirectedGraph();
    graph.addEdge("A", "B");
    graph.addEdge("A", "B");
    graph.addEdge("B", "A");
    expect(graph.neighbors("A")).toEqual(["B"]);
    expect(graph.neighbors("B")).toEqual(["A"]);
    expect(graph.edgeCount).toBe(1);
  });

  it("grafo do campus tem 7 vértices e 7 arestas", () => {
    const graph = createCampusGraph();
    expect(graph.vertexCount).toBe(7);
    expect(graph.edgeCount).toBe(7);
    expect(new Set(graph.vertices())).toEqual(new Set(CAMPUS_SECTORS));
    expect(graph.neighbors("SETOR_ISOLADO")).toEqual([]);
  });

  it("rota mínima PORTARIA → LABORATÓRIOS tem 3 arestas por uma das alternativas", () => {
    const graph = createCampusGraph();
    const path = graph.shortestUnweightedPath("PORTARIA", "LABORATÓRIOS");
    expect(path).not.toBeNull();
    const route = path as string[];
    expect(route).toHaveLength(4);
    expect(route[0]).toBe("PORTARIA");
    expect(route[3]).toBe("LABORATÓRIOS");
    expect(["DIATINF", "BIBLIOTECA"]).toContain(route[2]);
    expectContiguous(graph, route);
  });

  it("origem igual ao destino devolve [origem]", () => {
    expect(createCampusGraph().shortestUnweightedPath("PÁTIO", "PÁTIO")).toEqual(["PÁTIO"]);
  });

  it("devolve null para vértices desconectados", () => {
    expect(createCampusGraph().shortestUnweightedPath("PORTARIA", "SETOR_ISOLADO")).toBeNull();
  });

  it("devolve null para vértice inexistente (contrato do grafo)", () => {
    const graph = createCampusGraph();
    expect(graph.shortestUnweightedPath("PORTARIA", "INEXISTENTE")).toBeNull();
    expect(graph.shortestUnweightedPath("INEXISTENTE", "INEXISTENTE")).toBeNull();
  });

  it("rejeita laços", () => {
    expect(() => new UndirectedGraph().addEdge("A", "A")).toThrow(RangeError);
  });
});
