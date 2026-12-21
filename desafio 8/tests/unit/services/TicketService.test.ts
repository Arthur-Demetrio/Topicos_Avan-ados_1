import { describe, expect, it } from "vitest";
import { InvalidFieldError } from "../../../src/domain/errors/index.js";
import { TicketService } from "../../../src/services/TicketService.js";

describe("TicketService", () => {
  it("atende em ordem FIFO e devolve undefined quando vazio", () => {
    const tickets = new TicketService();
    tickets.open("101", "Senha do SUAP");
    tickets.open("102", "Wi-Fi");
    tickets.open("103", "Laboratório");
    expect(tickets.next()?.id).toBe("101");
    expect(tickets.next()?.id).toBe("102");
    expect(tickets.next()?.id).toBe("103");
    expect(tickets.next()).toBeUndefined();
  });

  it("rejeita identificador não numérico sem enfileirar", () => {
    const tickets = new TicketService();
    expect(() => tickets.open("abc", "x")).toThrow(InvalidFieldError);
    expect(tickets.size).toBe(0);
  });
});
