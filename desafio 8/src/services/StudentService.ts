import type { QueryCache } from "../cache/QueryCache.js";
import { DuplicateEnrollmentError } from "../domain/errors/DuplicateEnrollmentError.js";
import type { Student, StudentInput } from "../domain/models/Student.js";
import { normalizeEnrollment, toNumericIndexKey } from "../domain/validators/enrollment.js";
import { normalizeCourse, requireText } from "../domain/validators/text.js";
import type { StudentRepository } from "../repositories/StudentRepository.js";
import type { NumericBST } from "../trees/NumericBST.js";

/**
 * Cadastro, consulta e contagem de estudantes.
 *
 * É o ÚNICO lugar que coordena os efeitos sobre repositório, índice (BST) e cache.
 * Toda validação acontece antes de qualquer alteração de estado: uma tentativa
 * rejeitada não grava estudante, não indexa e não mexe no cache.
 *
 * Limitação: não há transação. Se uma etapa posterior à gravação falhasse
 * inesperadamente, as anteriores não seriam desfeitas (ver README).
 */
export class StudentService {
  constructor(
    private readonly repository: StudentRepository,
    private readonly index: NumericBST,
    private readonly courseCountCache: QueryCache<string, number>,
  ) {}

  /**
   * @throws InvalidEnrollmentError | InvalidFieldError | DuplicateEnrollmentError
   */
  register(input: StudentInput): Student {
    // 1. Validar tudo antes de alterar estado.
    const enrollment = normalizeEnrollment(input.enrollment);
    const name = requireText(input.name, "nome");
    const course = normalizeCourse(input.course);
    if (this.repository.exists(enrollment)) {
      throw new DuplicateEnrollmentError(enrollment);
    }

    // 2. Efeitos coordenados.
    const student: Student = { enrollment, name, course };
    this.repository.save(student);
    this.index.insert(toNumericIndexKey(enrollment));
    this.courseCountCache.invalidate(course);
    return student;
  }

  /**
   * Ausência é representada por `undefined` (não é erro nem sucesso de cadastro).
   * @throws InvalidEnrollmentError se o formato for inválido.
   */
  findByEnrollment(rawEnrollment: string): Student | undefined {
    return this.repository.findByEnrollment(normalizeEnrollment(rawEnrollment));
  }

  /** Estudantes ordenados pela matrícula (string oficial). */
  listAll(): Student[] {
    return this.repository
      .findAll()
      .sort((a, b) => a.enrollment.localeCompare(b.enrollment));
  }

  /**
   * Total de estudantes do curso, com cache por chave `trim().toUpperCase()`.
   * Zero é resultado válido: a presença é testada com `has`.
   * @throws InvalidFieldError se o curso estiver vazio.
   */
  countByCourse(rawCourse: string): number {
    const key = normalizeCourse(rawCourse);
    if (this.courseCountCache.has(key)) {
      return this.courseCountCache.get(key) as number;
    }
    const total = this.repository.findAll().filter((s) => s.course === key).length;
    this.courseCountCache.set(key, total);
    return total;
  }

  /** Índice experimental: matrículas numéricas em ordem (podem perder zeros à esquerda). */
  indexedEnrollments(): number[] {
    return this.index.inOrder();
  }

  isIndexed(rawEnrollment: string): boolean {
    return this.index.contains(toNumericIndexKey(normalizeEnrollment(rawEnrollment)));
  }
}
