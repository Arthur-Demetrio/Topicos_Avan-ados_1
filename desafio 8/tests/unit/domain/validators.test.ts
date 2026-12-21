import { describe, expect, it } from "vitest";
import {
  DomainError,
  InvalidEnrollmentError,
  InvalidFieldError,
} from "../../../src/domain/errors/index.js";
import { normalizeEnrollment, toNumericIndexKey } from "../../../src/domain/validators/enrollment.js";
import { normalizeSector } from "../../../src/domain/validators/sector.js";
import { normalizeCourse, requireText } from "../../../src/domain/validators/text.js";

describe("normalizeEnrollment", () => {
  // 3 casos parametrizados (aceitos), cada um com saída esperada explícita.
  it.each([
    { raw: "2026001", expected: "2026001" },
    { raw: "  2026002  ", expected: "2026002" },
    { raw: "0012345", expected: "0012345" },
  ])("aceita $raw → $expected", ({ raw, expected }) => {
    expect(normalizeEnrollment(raw)).toBe(expected);
  });

  // 6 casos parametrizados (rejeitados), todos esperando InvalidEnrollmentError.
  it.each([
    { raw: "2026A03", reason: "contém letra" },
    { raw: "202600", reason: "seis dígitos" },
    { raw: "20260011", reason: "oito dígitos" },
    { raw: "", reason: "vazia" },
    { raw: "   ", reason: "só espaços" },
    { raw: "2026 001", reason: "espaço interno" },
  ])("rejeita '$raw' ($reason)", ({ raw }) => {
    expect(() => normalizeEnrollment(raw)).toThrow(InvalidEnrollmentError);
  });

  it("conversão numérica perde zeros à esquerda (limitação documentada)", () => {
    expect(toNumericIndexKey("0012345")).toBe(12345);
  });
});

describe("requireText / normalizeCourse", () => {
  it("apara texto válido", () => {
    expect(requireText("  Ana Silva ", "nome")).toBe("Ana Silva");
  });

  it("rejeita texto vazio após trim com InvalidFieldError (um DomainError)", () => {
    const attempt = () => requireText("   ", "nome");
    expect(attempt).toThrow(InvalidFieldError);
    expect(attempt).toThrow(DomainError);
  });

  it("normaliza curso com trim().toUpperCase()", () => {
    expect(normalizeCourse("  tads ")).toBe("TADS");
  });
});

describe("normalizeSector", () => {
  it("usa trim().toUpperCase() preservando acentos", () => {
    expect(normalizeSector("  pátio ")).toBe("PÁTIO");
    expect(normalizeSector("patio")).toBe("PATIO");
  });

  it("rejeita código vazio", () => {
    expect(() => normalizeSector("  ")).toThrow(InvalidFieldError);
  });
});
