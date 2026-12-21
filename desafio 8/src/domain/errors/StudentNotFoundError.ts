import { DomainError } from "./DomainError.js";

/** Operação que exige um estudante existente (ex.: alterar nome). */
export class StudentNotFoundError extends DomainError {
  readonly enrollment: string;

  constructor(enrollment: string) {
    super(`Nenhum estudante encontrado com a matrícula ${enrollment}.`);
    this.enrollment = enrollment;
  }
}
