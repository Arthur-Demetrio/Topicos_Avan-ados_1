import { describe, expect, it } from "vitest";
import {
  DomainError,
  DuplicateEnrollmentError,
  InvalidEnrollmentError,
  SectorNotFoundError,
} from "../../../src/domain/errors/index.js";

describe("erros de domínio", () => {
  // 3 casos parametrizados: cada erro específico deve estender DomainError e Error.
  it.each([
    { error: new InvalidEnrollmentError("x"), name: "InvalidEnrollmentError" },
    { error: new DuplicateEnrollmentError("2026001"), name: "DuplicateEnrollmentError" },
    { error: new SectorNotFoundError("INEXISTENTE"), name: "SectorNotFoundError" },
  ])("$name estende DomainError", ({ error, name }) => {
    expect(error).toBeInstanceOf(DomainError);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe(name);
  });

  it("DuplicateEnrollmentError expõe a matrícula", () => {
    expect(new DuplicateEnrollmentError("2026001").enrollment).toBe("2026001");
  });
});
