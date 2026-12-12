import { describe, expect, test } from "vitest";
import { limiteDelNeto, netoConAuxilio, puedeTenerRetencion, tieneAuxilioDeTransporte, topeAuxilioDeTransporte, umbralAvisoRetencion } from "./cuentas";

// Cifras de referencia del documento "Módulo 1: Tu desprendible" (v1, 19 nov 2026), issue #2.
const HOY = "2026-12-11";
const SMMLV = 1_750_905;
const AUXILIO = 249_095;

describe("neto con auxilio de transporte (2026)", () => {
  test("$4.000.000: salud y pensión de $160.000, sin solidaridad ni auxilio", () => {
    expect(netoConAuxilio(4_000_000, HOY)).toEqual({ salud: 160_000, pension: 160_000, solidaridad: 0, auxilio: 0, neto: 3_680_000 });
  });

  test.each([
    [3_500_000, 3_469_095],
    [3_450_000, 3_423_095],
    [3_510_000, 3_229_200],
    [3_550_000, 3_266_000],
    [3_600_000, 3_312_000],
    [3_900_000, 3_588_000],
  ])("%i da un neto de %i", (salario, neto) => {
    expect(netoConAuxilio(salario, HOY).neto).toBe(neto);
  });

  test("el tope del auxilio es $3.501.810 y el límite del cálculo, 16 salarios mínimos", () => {
    expect(topeAuxilioDeTransporte(HOY)).toBe(3_501_810);
    expect(limiteDelNeto(HOY)).toBe(16 * SMMLV);
    expect(() => netoConAuxilio(limiteDelNeto(HOY) - 1, HOY)).not.toThrow();
    expect(() => netoConAuxilio(limiteDelNeto(HOY), HOY)).toThrow(RangeError);
  });

  test("el auxilio va hasta 2 salarios mínimos, incluido el tope", () => {
    expect(tieneAuxilioDeTransporte(2 * SMMLV, HOY)).toBe(true);
    expect(netoConAuxilio(2 * SMMLV, HOY).auxilio).toBe(AUXILIO);
    expect(netoConAuxilio(2 * SMMLV - 1, HOY).auxilio).toBe(AUXILIO);
    expect(netoConAuxilio(2 * SMMLV + 1, HOY).auxilio).toBe(0);
  });

  test("un salario mínimo: neto más auxilio", () => {
    expect(netoConAuxilio(SMMLV, HOY)).toEqual({ salud: 70_036, pension: 70_036, solidaridad: 0, auxilio: AUXILIO, neto: SMMLV - 140_072 + AUXILIO });
  });

  test("desde 4 salarios mínimos el desglose trae solidaridad", () => {
    const d = netoConAuxilio(4 * SMMLV, HOY);
    expect(d.solidaridad).toBe(70_036);
    expect(netoConAuxilio(4 * SMMLV - 1, HOY).solidaridad).toBe(0);
    expect(d.neto).toBe(4 * SMMLV - d.salud - d.pension - d.solidaridad);
  });

  test("el neto cuadra con el desglose", () => {
    for (const salario of [SMMLV, 3_000_000, 3_501_810, 8_000_000]) {
      const d = netoConAuxilio(salario, HOY);
      expect(d.neto).toBe(salario - d.salud - d.pension - d.solidaridad + d.auxilio);
    }
  });

  test("sin norma vigente en la fecha, lanza", () => {
    expect(() => netoConAuxilio(3_000_000, "2027-01-15")).toThrow(/smmlv/);
  });
});

describe("aviso de retención en la fuente (aproximado)", () => {
  test("el umbral 2026 queda alrededor de $7.200.000", () => {
    expect(umbralAvisoRetencion(HOY)).toBe(7_201_425);
  });

  test("avisa desde el umbral, no antes", () => {
    expect(puedeTenerRetencion(4_000_000, HOY)).toBe(false);
    expect(puedeTenerRetencion(7_201_424, HOY)).toBe(false);
    expect(puedeTenerRetencion(7_201_425, HOY)).toBe(true);
    expect(puedeTenerRetencion(10_000_000, HOY)).toBe(true);
  });
});
