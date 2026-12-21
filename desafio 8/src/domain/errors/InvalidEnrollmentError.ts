import { DomainError } from "./DomainError.js";

/** Matrícula que não contém exatamente sete dígitos após `trim()`. */
export class InvalidEnrollmentError extends DomainError {
  readonly receivedValue: string;

  constructor(receivedValue: string) {
    super(`Matrícula inválida: "${receivedValue}". Informe exatamente sete dígitos.`);
    this.receivedValue = receivedValue;
  }
}
