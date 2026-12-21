import type { Student } from "../domain/models/Student.js";

/**
 * Contrato de persistência de estudantes.
 *
 * `save` é um UPSERT: insere ou atualiza a chave existente. Quem impede duplicidade
 * no cadastro é o serviço (`StudentService.register`), não o repositório.
 * O repositório recebe chaves já normalizadas e não valida regras acadêmicas.
 */
export interface StudentRepository {
  save(student: Student): void;
  findByEnrollment(enrollment: string): Student | undefined;
  exists(enrollment: string): boolean;
  /** `true` se removeu; `false` se a chave não existia. */
  delete(enrollment: string): boolean;
  findAll(): Student[];
  readonly size: number;
}
