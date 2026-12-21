import { InvalidFieldError } from "../errors/InvalidFieldError.js";

/**
 * Normaliza o código de setor com `trim().toUpperCase()`, SEM remover acentos
 * ("pátio" vira "PÁTIO", que é diferente de "PATIO").
 * @throws InvalidFieldError quando o código fica vazio.
 */
export function normalizeSector(raw: string, field = "setor"): string {
  const value = raw.trim().toUpperCase();
  if (value.length === 0) {
    throw new InvalidFieldError(field, `O campo ${field} não pode ficar vazio.`);
  }
  return value;
}
