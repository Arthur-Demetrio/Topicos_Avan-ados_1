import { DomainError } from "./DomainError.js";

/** Setor (vértice) que não está cadastrado no grafo do campus. */
export class SectorNotFoundError extends DomainError {
  /** Código do setor já normalizado (`trim().toUpperCase()`). */
  readonly sector: string;

  constructor(sector: string) {
    super(`Setor não cadastrado: ${sector}.`);
    this.sector = sector;
  }
}
