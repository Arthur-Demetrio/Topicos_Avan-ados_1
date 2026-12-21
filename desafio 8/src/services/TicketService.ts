import { Queue } from "../collections/Queue.js";
import { InvalidFieldError } from "../domain/errors/InvalidFieldError.js";
import type { Ticket } from "../domain/models/Ticket.js";
import { requireText } from "../domain/validators/text.js";

const TICKET_ID_PATTERN = /^[0-9]+$/;

/** Fila de chamados atendidos em ordem de chegada (FIFO). */
export class TicketService {
  constructor(private readonly queue: Queue<Ticket> = new Queue()) {}

  /** @throws InvalidFieldError */
  open(rawId: string, rawDescription: string): Ticket {
    const id = requireText(rawId, "identificador");
    if (!TICKET_ID_PATTERN.test(id)) {
      throw new InvalidFieldError("identificador", `Identificador de chamado inválido: "${rawId}". Use apenas dígitos.`);
    }
    const description = requireText(rawDescription, "descrição");
    const ticket: Ticket = { id, description };
    this.queue.enqueue(ticket);
    return ticket;
  }

  /** Atende (remove) o próximo; `undefined` se a fila estiver vazia. */
  next(): Ticket | undefined {
    return this.queue.dequeue();
  }

  pending(): Ticket[] {
    return this.queue.toArray();
  }

  get size(): number {
    return this.queue.size;
  }
}
