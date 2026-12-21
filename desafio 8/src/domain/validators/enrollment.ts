import { InvalidEnrollmentError } from "../errors/InvalidEnrollmentError.js";

const ENROLLMENT_PATTERN = /^[0-9]{7}$/;

/**
 * Normaliza e valida a matrícula: `trim()` seguido de exatamente sete dígitos.
 * @throws InvalidEnrollmentError
 */
export function normalizeEnrollment(raw: string): string {
  const value = raw.trim();
  if (!ENROLLMENT_PATTERN.test(value)) {
    throw new InvalidEnrollmentError(raw);
  }
  return value;
}

/**
 * Converte uma matrícula JÁ VALIDADA na chave numérica do índice experimental (BST).
 *
 * Limitação: a conversão perde zeros à esquerda ("0012345" vira 12345).
 * Por isso a string continua sendo a identidade oficial; o número serve só para indexação.
 */
export function toNumericIndexKey(enrollment: string): number {
  return Number(enrollment);
}
