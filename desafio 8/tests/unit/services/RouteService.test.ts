import { describe, expect, it } from "vitest";
import { InvalidFieldError, SectorNotFoundError } from "../../../src/domain/errors/index.js";
import { createCampusGraph } from "../../../src/graphs/campusGraph.js";
import { RouteService } from "../../../src/services/RouteService.js";

describe("RouteService", () => {
  it("setor inexistente lança SectorNotFoundError com o código normalizado", () => {
    const routes = new RouteService(createCampusGraph());
    let caught: unknown;
    try {
      routes.findRoute("PORTARIA", " inexistente ");
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(SectorNotFoundError);
    expect((caught as SectorNotFoundError).sector).toBe("INEXISTENTE");
  });

  it("origem inexistente também lança", () => {
    const routes = new RouteService(createCampusGraph());
    expect(() => routes.findRoute("XYZ", "PORTARIA")).toThrow(SectorNotFoundError);
  });

  it("setores existentes desconectados devolvem null (não lança)", () => {
    const routes = new RouteService(createCampusGraph());
    expect(routes.findRoute("PORTARIA", "SETOR_ISOLADO")).toBeNull();
  });

  it("normaliza entrada sem remover acentos", () => {
    const routes = new RouteService(createCampusGraph());
    expect(routes.findRoute(" portaria ", "pátio")).toEqual(["PORTARIA", "PÁTIO"]);
    expect(() => routes.findRoute("PORTARIA", "PATIO")).toThrow(SectorNotFoundError);
  });

  it("origem igual ao destino devolve [origem]", () => {
    const routes = new RouteService(createCampusGraph());
    expect(routes.findRoute("diatinf", "DIATINF")).toEqual(["DIATINF"]);
  });

  it("código vazio lança InvalidFieldError", () => {
    const routes = new RouteService(createCampusGraph());
    expect(() => routes.findRoute("   ", "PORTARIA")).toThrow(InvalidFieldError);
  });
});
