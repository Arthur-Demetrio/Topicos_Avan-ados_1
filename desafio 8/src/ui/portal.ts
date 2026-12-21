/**
 * Controlador da interface: lê campos, chama serviços e apresenta resultados.
 * Não contém regras acadêmicas — elas ficam nos serviços.
 *
 * Política de erros:
 * - `DomainError` (esperado): apresentado ao usuário como mensagem de erro;
 *   nenhuma mensagem de sucesso é exibida.
 * - Qualquer outro erro (inesperado): mostra aviso genérico de falha, registra no
 *   console com `console.error` e é RELANÇADO, para chegar ao tratador global do
 *   navegador. Nunca é convertido em resultado válido.
 */
import { DomainError } from "../domain/errors/DomainError.js";
import type { Student } from "../domain/models/Student.js";
import type { Ticket } from "../domain/models/Ticket.js";
import { normalizeCourse } from "../domain/validators/text.js";
import { normalizeSector } from "../domain/validators/sector.js";
import { createPortal } from "../services/createPortal.js";
import {
  type Message,
  UNEXPECTED_ERROR_MESSAGE,
  describeCount,
  describeDomainError,
  describeLookup,
  describeNextTicket,
  describeRegistration,
  describeRename,
  describeRoute,
  describeTicketOpened,
  describeUndo,
} from "./presenters.js";

function byId<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (!(element instanceof type)) {
    throw new Error(`Elemento #${id} ausente ou de tipo inesperado.`);
  }
  return element;
}

function field(form: HTMLFormElement, name: string): string {
  const value = new FormData(form).get(name);
  return typeof value === "string" ? value : "";
}

function show(target: HTMLElement, message: Message): void {
  target.textContent = message.text;
  target.dataset["kind"] = message.kind;
}

const portal = createPortal();

const statusPortal = byId("status-portal", HTMLParagraphElement);
const formCadastro = byId("form-cadastro", HTMLFormElement);
const listaEstudantes = byId("lista-estudantes", HTMLTableSectionElement);
const formConsulta = byId("form-consulta", HTMLFormElement);
const resultadoConsulta = byId("resultado-consulta", HTMLParagraphElement);
const formEdicao = byId("form-edicao-nome", HTMLFormElement);
const botaoDesfazer = byId("botao-desfazer", HTMLButtonElement);
const resultadoHistorico = byId("resultado-historico", HTMLParagraphElement);
const formChamado = byId("form-chamado", HTMLFormElement);
const botaoAtender = byId("botao-atender", HTMLButtonElement);
const resultadoChamado = byId("resultado-chamado", HTMLParagraphElement);
const listaChamados = byId("lista-chamados", HTMLUListElement);
const formContagem = byId("form-contagem", HTMLFormElement);
const resultadoContagem = byId("resultado-contagem", HTMLParagraphElement);
const formRota = byId("form-rota", HTMLFormElement);
const resultadoRota = byId("resultado-rota", HTMLParagraphElement);

/** Executa a ação e apresenta o resultado no alvo, aplicando a política de erros. */
function run(target: HTMLElement, action: () => Message): boolean {
  // Limpa o aviso global para não deixar um sucesso anterior parecer resultado desta ação.
  statusPortal.textContent = "";
  delete statusPortal.dataset["kind"];
  try {
    show(target, action());
    return true;
  } catch (error) {
    if (error instanceof DomainError) {
      show(target, describeDomainError(error));
      return false;
    }
    show(target, UNEXPECTED_ERROR_MESSAGE);
    console.error("[Portal Acadêmico] Falha inesperada:", error);
    throw error;
  }
}

function renderStudents(students: Student[]): void {
  listaEstudantes.replaceChildren();
  if (students.length === 0) {
    const row = listaEstudantes.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 3;
    cell.textContent = "Nenhum estudante cadastrado.";
    return;
  }
  for (const student of students) {
    const row = listaEstudantes.insertRow();
    for (const value of [student.enrollment, student.name, student.course]) {
      row.insertCell().textContent = value;
    }
  }
}

function renderTickets(tickets: Ticket[]): void {
  listaChamados.replaceChildren(
    ...(tickets.length === 0
      ? [Object.assign(document.createElement("li"), { textContent: "Nenhum chamado na fila." })]
      : tickets.map((t) =>
          Object.assign(document.createElement("li"), { textContent: `#${t.id} — ${t.description}` }),
        )),
  );
}

formCadastro.addEventListener("submit", (event) => {
  event.preventDefault();
  const ok = run(statusPortal, () =>
    describeRegistration(
      portal.students.register({
        enrollment: field(formCadastro, "enrollment"),
        name: field(formCadastro, "name"),
        course: field(formCadastro, "course"),
      }),
    ),
  );
  if (ok) {
    formCadastro.reset();
    renderStudents(portal.students.listAll());
  }
});

formConsulta.addEventListener("submit", (event) => {
  event.preventDefault();
  const enrollment = field(formConsulta, "enrollment");
  run(resultadoConsulta, () => describeLookup(enrollment, portal.students.findByEnrollment(enrollment)));
});

formEdicao.addEventListener("submit", (event) => {
  event.preventDefault();
  const ok = run(resultadoHistorico, () =>
    describeRename(portal.names.rename(field(formEdicao, "enrollment"), field(formEdicao, "name"))),
  );
  if (ok) renderStudents(portal.students.listAll());
});

botaoDesfazer.addEventListener("click", () => {
  const ok = run(resultadoHistorico, () => describeUndo(portal.names.undo()));
  if (ok) renderStudents(portal.students.listAll());
});

formChamado.addEventListener("submit", (event) => {
  event.preventDefault();
  const ok = run(resultadoChamado, () => {
    const ticket = portal.tickets.open(field(formChamado, "id"), field(formChamado, "description"));
    return describeTicketOpened(ticket, portal.tickets.size);
  });
  if (ok) {
    formChamado.reset();
    renderTickets(portal.tickets.pending());
  }
});

botaoAtender.addEventListener("click", () => {
  run(resultadoChamado, () => describeNextTicket(portal.tickets.next()));
  renderTickets(portal.tickets.pending());
});

formContagem.addEventListener("submit", (event) => {
  event.preventDefault();
  const course = field(formContagem, "course");
  run(resultadoContagem, () => {
    const total = portal.students.countByCourse(course);
    return describeCount(normalizeCourse(course), total);
  });
});

formRota.addEventListener("submit", (event) => {
  event.preventDefault();
  const origin = field(formRota, "origin");
  const destination = field(formRota, "destination");
  run(resultadoRota, () => {
    const path = portal.routes.findRoute(origin, destination);
    return describeRoute(path, normalizeSector(origin, "origem"), normalizeSector(destination, "destino"));
  });
});

renderStudents(portal.students.listAll());
renderTickets(portal.tickets.pending());
