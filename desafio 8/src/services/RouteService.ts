import { SectorNotFoundError } from "../domain/errors/SectorNotFoundError.js";
import { normalizeSector } from "../domain/validators/sector.js";
import type { UndirectedGraph } from "../graphs/UndirectedGraph.js";

/**
 * Consulta de rotas entre setores.
 *
 * Diferença intencional de contrato:
 * - o grafo devolve `null` tanto para vértice inexistente quanto para ausência de rota;
 * - este serviço verifica a existência ANTES e lança `SectorNotFoundError`,
 *   de modo que `null` aqui significa apenas "setores existem, mas estão desconectados".
 */
export class RouteService {
  constructor(private readonly graph: UndirectedGraph) {}

  /**
   * @returns caminho mínimo (inclui origem e destino), `[origem]` se iguais, ou `null` sem rota.
   * @throws InvalidFieldError (código vazio) | SectorNotFoundError
   */
  findRoute(rawOrigin: string, rawDestination: string): string[] | null {
    const origin = normalizeSector(rawOrigin, "origem");
    const destination = normalizeSector(rawDestination, "destino");
    for (const sector of [origin, destination]) {
      if (!this.graph.hasVertex(sector)) {
        throw new SectorNotFoundError(sector);
      }
    }
    return this.graph.shortestUnweightedPath(origin, destination);
  }

  sectors(): string[] {
    return this.graph.vertices();
  }
}
