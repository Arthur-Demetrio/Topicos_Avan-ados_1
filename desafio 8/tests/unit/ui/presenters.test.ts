import { describe, expect, it } from "vitest";
import {
  DuplicateEnrollmentError,
  SectorNotFoundError,
} from "../../../src/domain/errors/index.js";
import {
  describeDomainError,
  describeLookup,
  describeNextTicket,
  describeRoute,
  describeUndo,
} from "../../../src/ui/presenters.js";

describe("presenters (sem DOM)", () => {
  it("consulta ausente informa ausência e não anuncia sucesso", () => {
    const message = describeLookup("9999999", undefined);
    expect(message.kind).not.toBe("success");
    expect(message.text).toMatch(/nenhum estudante/i);
    expect(message.text).not.toMatch(/cadastrad/i);
  });

  it("rota null e setor inexistente geram mensagens distintas", () => {
    const noRoute = describeRoute(null, "PORTARIA", "SETOR_ISOLADO");
    const notFound = describeDomainError(new SectorNotFoundError("INEXISTENTE"));
    expect(noRoute.text).toMatch(/não há rota/i);
    expect(notFound.text).toMatch(/não cadastrado/i);
    expect(notFound.text).toContain("INEXISTENTE");
    expect(notFound.kind).toBe("error");
    expect(noRoute.text).not.toBe(notFound.text);
  });

  it("rota encontrada informa número de trechos", () => {
    const message = describeRoute(["PORTARIA", "PÁTIO", "DIATINF", "LABORATÓRIOS"], "PORTARIA", "LABORATÓRIOS");
    expect(message.kind).toBe("success");
    expect(message.text).toContain("3 trechos");
  });

  it("duplicidade é apresentada como erro com a matrícula", () => {
    const message = describeDomainError(new DuplicateEnrollmentError("2026001"));
    expect(message.kind).toBe("error");
    expect(message.text).toContain("2026001");
  });

  it("fila vazia e histórico vazio não são sucesso", () => {
    expect(describeNextTicket(undefined).kind).toBe("info");
    expect(describeUndo(undefined).kind).toBe("info");
  });
});
