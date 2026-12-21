/**
 * Base de todos os erros ESPERADOS do domínio (regras acadêmicas violadas).
 *
 * A interface trata `DomainError` como resultado apresentável ao usuário.
 * Qualquer outro erro é considerado falha inesperada e é propagado
 * (ver política em README.md, seção "Erros").
 */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
