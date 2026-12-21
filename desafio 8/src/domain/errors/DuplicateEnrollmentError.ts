import { DomainError } from "./DomainError.js";

/** Tentativa de cadastrar uma matrícula que já existe. */
export class DuplicateEnrollmentError extends DomainError {
  /** Matrícula já normalizada (sem espaços). */
  readonly enrollment: string;

  constructor(enrollment: string) {
    super(`Já existe estudante cadastrado com a matrícula ${enrollment}.`);
    this.enrollment = enrollment;
  }
}
