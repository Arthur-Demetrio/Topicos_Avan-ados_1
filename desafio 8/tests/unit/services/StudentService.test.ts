import { describe, expect, it, vi } from "vitest";
import {
  DuplicateEnrollmentError,
  InvalidEnrollmentError,
  InvalidFieldError,
} from "../../../src/domain/errors/index.js";
import { createPortal } from "../../../src/services/createPortal.js";

describe("StudentService", () => {
  it("cadastra com dados normalizados e indexa a matrícula", () => {
    const portal = createPortal();
    const student = portal.students.register({
      enrollment: "  2026001 ",
      name: "  Ana Silva  ",
      course: " tads ",
    });
    expect(student).toEqual({ enrollment: "2026001", name: "Ana Silva", course: "TADS" });
    expect(portal.repository.findByEnrollment("2026001")).toEqual(student);
    expect(portal.repository.size).toBe(1);
    expect(portal.students.isIndexed("2026001")).toBe(true);
  });

  it("rejeita duplicidade com espaços, expõe matrícula normalizada e preserva o estado", () => {
    const portal = createPortal();
    portal.students.register({ enrollment: "2026001", name: "Ana Silva", course: "TADS" });
    portal.students.countByCourse("TADS"); // popula o cache

    let caught: unknown;
    try {
      portal.students.register({ enrollment: " 2026001  ", name: "Outra Pessoa", course: "TADS" });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(DuplicateEnrollmentError);
    expect((caught as DuplicateEnrollmentError).enrollment).toBe("2026001");
    expect(portal.repository.size).toBe(1);
    expect(portal.repository.findByEnrollment("2026001")?.name).toBe("Ana Silva");
    expect(portal.students.indexedEnrollments()).toEqual([2026001]);
    expect(portal.courseCountCache.has("TADS")).toBe(true); // tentativa rejeitada não invalida
  });

  // 3 casos parametrizados de entrada inválida; cada um com o erro esperado explícito.
  it.each([
    { input: { enrollment: "2026A03", name: "Carla", course: "TADS" }, error: InvalidEnrollmentError },
    { input: { enrollment: "2026003", name: "   ", course: "TADS" }, error: InvalidFieldError },
    { input: { enrollment: "2026003", name: "Carla", course: "  " }, error: InvalidFieldError },
  ])("entrada inválida $input.enrollment/$input.name/$input.course não produz efeitos", ({ input, error }) => {
    const portal = createPortal();
    portal.students.countByCourse("TADS");
    const save = vi.spyOn(portal.repository, "save");
    const insert = vi.spyOn(portal.index, "insert");

    expect(() => portal.students.register(input)).toThrow(error);

    expect(save).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
    expect(portal.repository.size).toBe(0);
    expect(portal.index.size).toBe(0);
    expect(portal.nameHistory.size).toBe(0);
    expect(portal.courseCountCache.has("TADS")).toBe(true);
  });

  it("cadastro invalida a contagem do curso afetado e a próxima consulta recomputa", () => {
    const portal = createPortal();
    portal.students.register({ enrollment: "2026001", name: "Ana Silva", course: "TADS" });
    expect(portal.students.countByCourse("TADS")).toBe(1);
    expect(portal.students.countByCourse("REDES")).toBe(0);

    portal.students.register({ enrollment: "2026002", name: "Bruno Lima", course: "tads" });

    expect(portal.courseCountCache.has("TADS")).toBe(false);
    expect(portal.courseCountCache.has("REDES")).toBe(true); // outro curso não é afetado
    expect(portal.students.countByCourse("TADS")).toBe(2);
  });

  it("contagem reaproveita o cache (findAll chamado uma vez) inclusive para zero", () => {
    const portal = createPortal();
    const findAll = vi.spyOn(portal.repository, "findAll");

    expect(portal.students.countByCourse("redes")).toBe(0);
    expect(portal.students.countByCourse(" REDES ")).toBe(0);
    expect(findAll).toHaveBeenCalledTimes(1);
    expect(portal.courseCountCache.get("REDES")).toBe(0);
  });

  it("consulta inexistente devolve undefined; formato inválido lança", () => {
    const portal = createPortal();
    expect(portal.students.findByEnrollment("9999999")).toBeUndefined();
    expect(() => portal.students.findByEnrollment("abc")).toThrow(InvalidEnrollmentError);
  });
});
