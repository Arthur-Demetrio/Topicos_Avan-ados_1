import { InvalidFieldError } from "../errors/InvalidFieldError.js";

/**
 * Exige texto não vazio após `trim()` e devolve o valor aparado.
 * @throws InvalidFieldError
 */
export function requireText(raw: string, field: string): string {
  const value = raw.trim();
  if (value.length === 0) {
    throw new InvalidFieldError(field, `O campo ${field} não pode ficar vazio.`);
  }
  return value;
}

/**
 * Normaliza a chave de curso com `trim().toUpperCase()`. Usada no cadastro e na contagem.
 * @throws InvalidFieldError
 */
export function normalizeCourse(raw: string): string {
  return requireText(raw, "curso").toUpperCase();
}
