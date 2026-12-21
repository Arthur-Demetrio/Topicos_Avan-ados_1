import { QueryCache } from "../cache/QueryCache.js";
import { Queue } from "../collections/Queue.js";
import { Stack } from "../collections/Stack.js";
import type { Ticket } from "../domain/models/Ticket.js";
import { createCampusGraph } from "../graphs/campusGraph.js";
import type { UndirectedGraph } from "../graphs/UndirectedGraph.js";
import { InMemoryStudentRepository } from "../repositories/InMemoryStudentRepository.js";
import type { StudentRepository } from "../repositories/StudentRepository.js";
import { NumericBST } from "../trees/NumericBST.js";
import { type NameChange, NameHistoryService } from "./NameHistoryService.js";
import { RouteService } from "./RouteService.js";
import { StudentService } from "./StudentService.js";
import { TicketService } from "./TicketService.js";

/** Raiz de composição: liga estruturas e serviços. Usada pela interface e pelos testes. */
export interface Portal {
  readonly repository: StudentRepository;
  readonly index: NumericBST;
  readonly courseCountCache: QueryCache<string, number>;
  readonly nameHistory: Stack<NameChange>;
  readonly ticketQueue: Queue<Ticket>;
  readonly graph: UndirectedGraph;
  readonly students: StudentService;
  readonly names: NameHistoryService;
  readonly tickets: TicketService;
  readonly routes: RouteService;
}

/** Cria um portal novo, com repositório, cache, histórico e fila vazios. */
export function createPortal(): Portal {
  const repository = new InMemoryStudentRepository();
  const index = new NumericBST();
  const courseCountCache = new QueryCache<string, number>();
  const nameHistory = new Stack<NameChange>();
  const ticketQueue = new Queue<Ticket>();
  const graph = createCampusGraph();

  return {
    repository,
    index,
    courseCountCache,
    nameHistory,
    ticketQueue,
    graph,
    students: new StudentService(repository, index, courseCountCache),
    names: new NameHistoryService(repository, nameHistory),
    tickets: new TicketService(ticketQueue),
    routes: new RouteService(graph),
  };
}
