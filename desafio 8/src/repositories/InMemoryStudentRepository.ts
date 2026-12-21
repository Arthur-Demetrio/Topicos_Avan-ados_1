import type { Student } from "../domain/models/Student.js";
import type { StudentRepository } from "./StudentRepository.js";

/** Implementação em memória com `Map<matrícula, Student>`. */
export class InMemoryStudentRepository implements StudentRepository {
  #students = new Map<string, Student>();

  save(student: Student): void {
    // Cópia congelada: alterações externas não afetam o estado armazenado.
    this.#students.set(student.enrollment, Object.freeze({ ...student }));
  }

  findByEnrollment(enrollment: string): Student | undefined {
    return this.#students.get(enrollment);
  }

  exists(enrollment: string): boolean {
    return this.#students.has(enrollment);
  }

  delete(enrollment: string): boolean {
    return this.#students.delete(enrollment);
  }

  findAll(): Student[] {
    return [...this.#students.values()];
  }

  get size(): number {
    return this.#students.size;
  }
}
