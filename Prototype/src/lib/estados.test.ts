import { describe, expect, it } from "vitest";
import {
  esEstadoFinal,
  esEstadoOrden,
  indicePaso,
  puedeTransicionar,
  transicionesPermitidas,
} from "./estados";

describe("Máquina de estados", () => {
  it("reconoce estados válidos", () => {
    expect(esEstadoOrden("RECIBIDO")).toBe(true);
    expect(esEstadoOrden("ENTREGADO")).toBe(true);
  });

  it("rechaza estados desconocidos", () => {
    expect(esEstadoOrden("ESTADO_FALSO")).toBe(false);
  });

  it("permite pasar de RECIBIDO a EN_DIAGNOSTICO", () => {
    expect(puedeTransicionar("RECIBIDO", "EN_DIAGNOSTICO")).toBe(true);
  });

  it("permite cancelar una orden recibida", () => {
    expect(puedeTransicionar("RECIBIDO", "CANCELADO")).toBe(true);
  });

  it("rechaza una transición hacia ENTREGADO desde RECIBIDO", () => {
    expect(puedeTransicionar("RECIBIDO", "ENTREGADO")).toBe(false);
  });

  it("permite pasar de EN_REPARACION a LISTO", () => {
    expect(puedeTransicionar("EN_REPARACION", "LISTO")).toBe(true);
  });

  it("permite volver de EN_REPARACION a ESPERA_REPUESTO", () => {
    expect(puedeTransicionar("EN_REPARACION", "ESPERA_REPUESTO")).toBe(true);
  });

  it("no permite cambiar el estado ENTREGADO", () => {
    expect(puedeTransicionar("ENTREGADO", "CANCELADO")).toBe(false);
  });

  it("no permite cambiar el estado CANCELADO", () => {
    expect(puedeTransicionar("CANCELADO", "RECIBIDO")).toBe(false);
  });

  it("identifica los estados finales", () => {
    expect(esEstadoFinal("ENTREGADO")).toBe(true);
    expect(esEstadoFinal("CANCELADO")).toBe(true);
    expect(esEstadoFinal("LISTO")).toBe(false);
  });

  it("devuelve las transiciones disponibles", () => {
    expect(transicionesPermitidas("RECIBIDO")).toContain("EN_DIAGNOSTICO");
  });

  it("devuelve una lista vacía para estados desconocidos", () => {
    expect(transicionesPermitidas("ESTADO_FALSO")).toEqual([]);
  });

  it("devuelve el índice correcto del seguimiento público", () => {
    expect(indicePaso("RECIBIDO")).toBe(0);
    expect(indicePaso("EN_DIAGNOSTICO")).toBe(1);
    expect(indicePaso("EN_REPARACION")).toBe(2);
    expect(indicePaso("LISTO")).toBe(3);
    expect(indicePaso("ENTREGADO")).toBe(4);
  });

  it("devuelve -1 para una orden cancelada", () => {
    expect(indicePaso("CANCELADO")).toBe(-1);
  });
});
