/**
 * Sequência de aceitação (etapas 1–15 do enunciado).
 *
 * Independência: cada teste cria um portal NOVO e reexecuta as ações das etapas
 * anteriores (`replayUntil`) antes de verificar a sua. Nenhum estado é compartilhado
 * entre testes, então qualquer um pode rodar isolado (ex.: `vitest -t "Etapa 6"`).
 */
import { describe, expect, it, vi } from "vitest";
import {
  DuplicateEnrollmentError,
  InvalidEnrollmentError,
  SectorNotFoundError,
} from "../../src/domain/errors/index.js";
import { type Portal, createPortal } from "../../src/services/createPortal.js";
import { describeDomainError, describeLookup, describeRoute } from "../../src/ui/presenters.js";

/** Ação de cada etapa (sem asserções). Etapas que devem falhar engolem só o erro esperado. */
const actions: Record<number, (p: Portal) => void> = {
  1: (p) => p.students.register({ enrollment: "2026001", name: "Ana Silva", course: "TADS" }),
  2: (p) => p.students.countByCourse("tads"),
  3: (p) => p.students.countByCourse("tads"),
  4: (p) => expectThrow(() => p.students.register({ enrollment: "2026001", name: "Outra Pessoa", course: "TADS" }), DuplicateEnrollmentError),
  5: (p) => p.students.register({ enrollment: "2026002", name: "Bruno Lima", course: "TADS" }),
  6: (p) => p.students.countByCourse("TADS"),
  7: (p) => p.students.countByCourse("REDES"),
  8: (p) => expectThrow(() => p.students.register({ enrollment: "2026A03", name: "Carla", course: "TADS" }), InvalidEnrollmentError),
  9: (p) => p.students.findByEnrollment("9999999"),
  10: (p) => {
    p.names.rename("2026001", "Ana Souza");
    p.names.rename("2026001", "Ana Costa");
    p.names.undo();
  },
  11: (p) => {
    for (const id of ["101", "102", "103"]) p.tickets.open(id, `Chamado ${id}`);
    for (let i = 0; i < 4; i += 1) p.tickets.next();
  },
  12: (p) => p.routes.findRoute("PORTARIA", "LABORATÓRIOS"),
  13: (p) => p.routes.findRoute("PORTARIA", "SETOR_ISOLADO"),
  14: (p) => expectThrow(() => p.routes.findRoute("PORTARIA", "INEXISTENTE"), SectorNotFoundError),
};

function expectThrow(fn: () => unknown, type: new (...args: never[]) => Error): void {
  try {
    fn();
  } catch (error) {
    if (error instanceof type) return;
    throw error;
  }
  throw new Error(`Esperava ${type.name}`);
}

/** Portal novo com as etapas 1..(step-1) já aplicadas. */
function replayUntil(step: number): Portal {
  const portal = createPortal();
  for (let s = 1; s < step; s += 1) actions[s]?.(portal);
  return portal;
}

describe("Sequência de aceitação", () => {
  it("Etapa 1: cadastra Ana; repositório com 1 e matrícula no índice", () => {
    const p = replayUntil(1);
    const ana = p.students.register({ enrollment: "2026001", name: "Ana Silva", course: "TADS" });
    expect(ana).toEqual({ enrollment: "2026001", name: "Ana Silva", course: "TADS" });
    expect(p.repository.size).toBe(1);
    expect(p.students.isIndexed("2026001")).toBe(true);
  });

  it("Etapa 2: contar 'tads' retorna 1 e armazena sob TADS", () => {
    const p = replayUntil(2);
    expect(p.students.countByCourse("tads")).toBe(1);
    expect(p.courseCountCache.has("TADS")).toBe(true);
    expect(p.courseCountCache.get("TADS")).toBe(1);
  });

  it("Etapa 3: repetir a contagem retorna 1 do cache", () => {
    const p = replayUntil(3);
    const findAll = vi.spyOn(p.repository, "findAll");
    expect(p.students.countByCourse("tads")).toBe(1);
    expect(findAll).not.toHaveBeenCalled();
  });

  it("Etapa 4: duplicidade lança DuplicateEnrollmentError(2026001) e preserva Ana", () => {
    const p = replayUntil(4);
    let caught: unknown;
    try {
      p.students.register({ enrollment: "2026001", name: "Outra Pessoa", course: "TADS" });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(DuplicateEnrollmentError);
    expect((caught as DuplicateEnrollmentError).enrollment).toBe("2026001");
    expect(p.repository.findByEnrollment("2026001")?.name).toBe("Ana Silva");
    expect(p.repository.size).toBe(1);
  });

  it("Etapa 5: cadastra Bruno e invalida a entrada TADS do cache", () => {
    const p = replayUntil(5);
    expect(p.courseCountCache.has("TADS")).toBe(true);
    p.students.register({ enrollment: "2026002", name: "Bruno Lima", course: "TADS" });
    expect(p.repository.size).toBe(2);
    expect(p.courseCountCache.has("TADS")).toBe(false);
  });

  it("Etapa 6: contar TADS recomputa e retorna 2", () => {
    const p = replayUntil(6);
    const findAll = vi.spyOn(p.repository, "findAll");
    expect(p.students.countByCourse("TADS")).toBe(2);
    expect(findAll).toHaveBeenCalledTimes(1);
  });

  it("Etapa 7: REDES retorna e armazena 0; próxima consulta é acerto de cache", () => {
    const p = replayUntil(7);
    const findAll = vi.spyOn(p.repository, "findAll");
    expect(p.students.countByCourse("REDES")).toBe(0);
    expect(p.courseCountCache.has("REDES")).toBe(true);
    expect(p.students.countByCourse("REDES")).toBe(0);
    expect(findAll).toHaveBeenCalledTimes(1);
  });

  it("Etapa 8: 2026A03 lança InvalidEnrollmentError sem gravar nem indexar", () => {
    const p = replayUntil(8);
    const save = vi.spyOn(p.repository, "save");
    const insert = vi.spyOn(p.index, "insert");
    expect(() => p.students.register({ enrollment: "2026A03", name: "Carla", course: "TADS" })).toThrow(
      InvalidEnrollmentError,
    );
    expect(save).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
    expect(p.repository.size).toBe(2);
    expect(p.index.size).toBe(2);
  });

  it("Etapa 9: 9999999 inexistente → undefined; interface informa ausência", () => {
    const p = replayUntil(9);
    const result = p.students.findByEnrollment("9999999");
    expect(result).toBeUndefined();
    const message = describeLookup("9999999", result);
    expect(message.kind).not.toBe("success");
    expect(message.text).toMatch(/nenhum estudante/i);
  });

  it("Etapa 10: Ana Souza → Ana Costa → desfazer volta a Ana Souza; pilha perde 1", () => {
    const p = replayUntil(10);
    p.names.rename("2026001", "Ana Souza");
    p.names.rename("2026001", "Ana Costa");
    const before = p.names.historySize;
    p.names.undo();
    expect(p.repository.findByEnrollment("2026001")?.name).toBe("Ana Souza");
    expect(p.names.historySize).toBe(before - 1);
  });

  it("Etapa 11: chamados 101, 102, 103 atendidos em ordem; quarta tentativa undefined", () => {
    const p = replayUntil(11);
    for (const id of ["101", "102", "103"]) p.tickets.open(id, `Chamado ${id}`);
    const served = [p.tickets.next()?.id, p.tickets.next()?.id, p.tickets.next()?.id];
    expect(served).toEqual(["101", "102", "103"]);
    expect(p.tickets.next()).toBeUndefined();
  });

  it("Etapa 12: PORTARIA → LABORATÓRIOS com 3 arestas via DIATINF ou BIBLIOTECA", () => {
    const p = replayUntil(12);
    const path = p.routes.findRoute("PORTARIA", "LABORATÓRIOS");
    expect([
      ["PORTARIA", "PÁTIO", "DIATINF", "LABORATÓRIOS"],
      ["PORTARIA", "PÁTIO", "BIBLIOTECA", "LABORATÓRIOS"],
    ]).toContainEqual(path);
  });

  it("Etapa 13: PORTARIA → SETOR_ISOLADO devolve null; interface informa sem rota", () => {
    const p = replayUntil(13);
    const path = p.routes.findRoute("PORTARIA", "SETOR_ISOLADO");
    expect(path).toBeNull();
    expect(describeRoute(path, "PORTARIA", "SETOR_ISOLADO").text).toMatch(/não há rota/i);
  });

  it("Etapa 14: PORTARIA → INEXISTENTE lança SectorNotFoundError; interface identifica", () => {
    const p = replayUntil(14);
    let caught: unknown;
    try {
      p.routes.findRoute("PORTARIA", "INEXISTENTE");
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(SectorNotFoundError);
    expect(describeDomainError(caught as SectorNotFoundError).text).toMatch(/setor não cadastrado: INEXISTENTE/i);
  });

  it("Etapa 15: percurso da BST é [2026001, 2026002]", () => {
    const p = replayUntil(15);
    expect(p.students.indexedEnrollments()).toEqual([2026001, 2026002]);
  });
});
