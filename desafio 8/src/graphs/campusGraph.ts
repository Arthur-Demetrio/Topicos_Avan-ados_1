import { UndirectedGraph } from "./UndirectedGraph.js";

/**
 * Dados DIDÁTICOS e fictícios: este grafo não representa o mapa real do campus.
 * Contém ciclos, rotas mínimas alternativas e um componente isolado (SETOR_ISOLADO).
 */
export const CAMPUS_SECTORS = [
  "PORTARIA",
  "PÁTIO",
  "DIATINF",
  "LABORATÓRIOS",
  "BIBLIOTECA",
  "REFEITÓRIO",
  "SETOR_ISOLADO",
] as const;

export const CAMPUS_CONNECTIONS: ReadonlyArray<readonly [string, string]> = [
  ["PORTARIA", "PÁTIO"],
  ["PÁTIO", "DIATINF"],
  ["DIATINF", "LABORATÓRIOS"],
  ["PÁTIO", "BIBLIOTECA"],
  ["BIBLIOTECA", "REFEITÓRIO"],
  ["REFEITÓRIO", "PÁTIO"],
  ["LABORATÓRIOS", "BIBLIOTECA"],
];

export function createCampusGraph(): UndirectedGraph {
  const graph = new UndirectedGraph();
  for (const sector of CAMPUS_SECTORS) {
    graph.addVertex(sector);
  }
  for (const [a, b] of CAMPUS_CONNECTIONS) {
    graph.addEdge(a, b);
  }
  return graph;
}
