import { DomainError } from "./DomainError.js";

/** Campo textual obrigatório vazio ou em formato inválido (nome, curso, setor...). */
export class InvalidFieldError extends DomainError {
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}
