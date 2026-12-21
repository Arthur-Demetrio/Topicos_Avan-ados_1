import { describe, expect, it } from "vitest";
import { InMemoryStudentRepository } from "../../../src/repositories/InMemoryStudentRepository.js";

const ana = { enrollment: "2026001", name: "Ana Silva", course: "TADS" };

describe("InMemoryStudentRepository", () => {
  it("salva e consulta por matrícula", () => {
    const repo = new InMemoryStudentRepository();
    repo.save(ana);
    expect(repo.findByEnrollment("2026001")).toEqual(ana);
    expect(repo.exists("2026001")).toBe(true);
    expect(repo.size).toBe(1);
  });

  it("save atualiza chave existente sem aumentar o tamanho", () => {
    const repo = new InMemoryStudentRepository();
    repo.save(ana);
    repo.save({ ...ana, name: "Ana Souza" });
    expect(repo.size).toBe(1);
    expect(repo.findByEnrollment("2026001")?.name).toBe("Ana Souza");
  });

  it("chave ausente devolve undefined", () => {
    const repo = new InMemoryStudentRepository();
    expect(repo.findByEnrollment("9999999")).toBeUndefined();
    expect(repo.exists("9999999")).toBe(false);
  });

  it("exclui chave presente e depois informa ausência", () => {
    const repo = new InMemoryStudentRepository();
    repo.save(ana);
    expect(repo.delete("2026001")).toBe(true);
    expect(repo.findByEnrollment("2026001")).toBeUndefined();
    expect(repo.size).toBe(0);
    expect(repo.delete("2026001")).toBe(false);
  });
});
