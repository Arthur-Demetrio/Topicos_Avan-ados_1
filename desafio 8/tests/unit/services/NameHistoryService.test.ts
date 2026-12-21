import { describe, expect, it } from "vitest";
import { StudentNotFoundError } from "../../../src/domain/errors/index.js";
import { createPortal } from "../../../src/services/createPortal.js";

function portalWithAna() {
  const portal = createPortal();
  portal.students.register({ enrollment: "2026001", name: "Ana Silva", course: "TADS" });
  return portal;
}

describe("NameHistoryService", () => {
  it("desfazer restaura o nome anterior e remove uma entrada sem criar outra", () => {
    const portal = portalWithAna();
    portal.names.rename("2026001", "Ana Souza");
    portal.names.rename("2026001", "Ana Costa");
    expect(portal.names.historySize).toBe(2);

    const restored = portal.names.undo();

    expect(restored?.name).toBe("Ana Souza");
    expect(portal.repository.findByEnrollment("2026001")?.name).toBe("Ana Souza");
    expect(portal.names.historySize).toBe(1);
  });

  it("sem histórico, undo devolve undefined", () => {
    const portal = portalWithAna();
    expect(portal.names.undo()).toBeUndefined();
    expect(portal.repository.findByEnrollment("2026001")?.name).toBe("Ana Silva");
  });

  it("renomear estudante inexistente lança e não cria histórico", () => {
    const portal = createPortal();
    expect(() => portal.names.rename("9999999", "Alguém")).toThrow(StudentNotFoundError);
    expect(portal.names.historySize).toBe(0);
  });

  it("cadastro não cria entrada de histórico", () => {
    expect(portalWithAna().names.historySize).toBe(0);
  });
});
