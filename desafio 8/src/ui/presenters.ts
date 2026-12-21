/**
 * Transformação de resultados de serviço em mensagens. Funções puras, sem DOM,
 * para que o significado das mensagens possa ser testado.
 */
import {
  DomainError,
  DuplicateEnrollmentError,
  InvalidEnrollmentError,
  SectorNotFoundError,
  StudentNotFoundError,
} from "../domain/errors/index.js";
import type { Student } from "../domain/models/Student.js";
import type { Ticket } from "../domain/models/Ticket.js";

export type MessageKind = "success" | "info" | "error";

export interface Message {
  readonly kind: MessageKind;
  readonly text: string;
}

export const UNEXPECTED_ERROR_MESSAGE: Message = {
  kind: "error",
  text: "Ocorreu uma falha inesperada. A operação não foi concluída; detalhes foram registrados no console.",
};

export function describeRegistration(student: Student): Message {
  return {
    kind: "success",
    text: `Estudante ${student.name} (matrícula ${student.enrollment}) cadastrado em ${student.course}.`,
  };
}

export function describeLookup(enrollment: string, student: Student | undefined): Message {
  if (student === undefined) {
    return {
      kind: "info",
      text: `Nenhum estudante encontrado com a matrícula ${enrollment.trim()}.`,
    };
  }
  return {
    kind: "success",
    text: `Encontrado: ${student.name} — matrícula ${student.enrollment}, curso ${student.course}.`,
  };
}

export function describeRename(student: Student): Message {
  return {
    kind: "success",
    text: `Nome da matrícula ${student.enrollment} alterado para ${student.name}.`,
  };
}

export function describeUndo(student: Student | undefined): Message {
  if (student === undefined) {
    return { kind: "info", text: "Não há alteração de nome para desfazer." };
  }
  return {
    kind: "success",
    text: `Alteração desfeita: matrícula ${student.enrollment} voltou a se chamar ${student.name}.`,
  };
}

export function describeTicketOpened(ticket: Ticket, queueSize: number): Message {
  return {
    kind: "success",
    text: `Chamado ${ticket.id} adicionado à fila (${queueSize} aguardando).`,
  };
}

export function describeNextTicket(ticket: Ticket | undefined): Message {
  if (ticket === undefined) {
    return { kind: "info", text: "Não há chamados aguardando atendimento." };
  }
  return { kind: "success", text: `Atendendo chamado ${ticket.id}: ${ticket.description}.` };
}

export function describeCount(courseKey: string, total: number): Message {
  const noun = total === 1 ? "estudante cadastrado" : "estudantes cadastrados";
  return { kind: "success", text: `${courseKey}: ${total} ${noun}.` };
}

export function describeRoute(path: string[] | null, origin: string, destination: string): Message {
  if (path === null) {
    return {
      kind: "info",
      text: `Não há rota entre ${origin} e ${destination}: os setores existem, mas não estão conectados.`,
    };
  }
  if (path.length === 1) {
    return { kind: "success", text: `Origem e destino são o mesmo setor: ${path[0]}.` };
  }
  const edges = path.length - 1;
  return {
    kind: "success",
    text: `Rota mínima (${edges} trecho${edges === 1 ? "" : "s"}): ${path.join(" → ")}.`,
  };
}

/** Mensagem para erros ESPERADOS do domínio. */
export function describeDomainError(error: DomainError): Message {
  if (error instanceof DuplicateEnrollmentError) {
    return {
      kind: "error",
      text: `Cadastro recusado: a matrícula ${error.enrollment} já pertence a outro estudante. O cadastro original foi mantido.`,
    };
  }
  if (error instanceof InvalidEnrollmentError) {
    return { kind: "error", text: `Operação recusada. ${error.message}` };
  }
  if (error instanceof SectorNotFoundError) {
    return { kind: "error", text: `Setor não cadastrado: ${error.sector}. Verifique o código informado.` };
  }
  if (error instanceof StudentNotFoundError) {
    return { kind: "error", text: error.message };
  }
  return { kind: "error", text: error.message };
}
