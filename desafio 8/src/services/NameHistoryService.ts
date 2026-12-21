import { Stack } from "../collections/Stack.js";
import { StudentNotFoundError } from "../domain/errors/StudentNotFoundError.js";
import type { Student } from "../domain/models/Student.js";
import { normalizeEnrollment } from "../domain/validators/enrollment.js";
import { requireText } from "../domain/validators/text.js";
import type { StudentRepository } from "../repositories/StudentRepository.js";

export interface NameChange {
  readonly enrollment: string;
  readonly previousName: string;
  readonly newName: string;
}

/** Alteração de nome com histórico em pilha (desfazer a última edição). */
export class NameHistoryService {
  constructor(
    private readonly repository: StudentRepository,
    private readonly history: Stack<NameChange> = new Stack(),
  ) {}

  /**
   * Altera o nome e empilha a alteração.
   * @throws InvalidEnrollmentError | InvalidFieldError | StudentNotFoundError
   */
  rename(rawEnrollment: string, rawName: string): Student {
    const enrollment = normalizeEnrollment(rawEnrollment);
    const newName = requireText(rawName, "novo nome");
    const current = this.repository.findByEnrollment(enrollment);
    if (current === undefined) {
      throw new StudentNotFoundError(enrollment);
    }
    const updated: Student = { ...current, name: newName };
    this.history.push({ enrollment, previousName: current.name, newName });
    this.repository.save(updated);
    return updated;
  }

  /**
   * Desfaz a última alteração restaurando o nome anterior DIRETAMENTE no repositório,
   * sem passar por `rename` — portanto não cria nova entrada de histórico.
   * Sem histórico, devolve `undefined`.
   * @throws StudentNotFoundError se o estudante deixou de existir (o histórico é preservado).
   */
  undo(): Student | undefined {
    const change = this.history.peek();
    if (change === undefined) {
      return undefined;
    }
    const current = this.repository.findByEnrollment(change.enrollment);
    if (current === undefined) {
      throw new StudentNotFoundError(change.enrollment);
    }
    this.history.pop();
    const restored: Student = { ...current, name: change.previousName };
    this.repository.save(restored);
    return restored;
  }

  get historySize(): number {
    return this.history.size;
  }
}
