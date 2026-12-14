import { fechaConNormas, hoyEnColombia } from "@makers/conocimiento";
import type { Modulo, PerfilFinanciero } from "@makers/core";
import { loBasico } from "./modulos/00-lo-basico";
import { desprendible } from "./modulos/01-desprendible";
import { primaYCesantias } from "./modulos/02-prima-cesantias";
import { planDelMes } from "./modulos/03-plan-del-mes";
import { colchon } from "./modulos/04-colchon";
import { costoDeuda } from "./modulos/05-costo-deuda";
import { tarjeta } from "./modulos/06-tarjeta";
import { historial } from "./modulos/07-historial";
import { siNoPuedoPagar } from "./modulos/08-si-no-puedo-pagar";
import { fraudes } from "./modulos/09-fraudes";
import { invertirSimple } from "./modulos/10-invertir-simple";
import { primeraInversion } from "./modulos/11-primera-inversion";
import { cripto } from "./modulos/12-cripto";

export { loBasico } from "./modulos/00-lo-basico";
export { desprendible } from "./modulos/01-desprendible";
export { primaYCesantias, SALARIO_EJEMPLO } from "./modulos/02-prima-cesantias";

/**
 * El Módulo 0 (Lo básico) y los 12 módulos del núcleo, en orden, con las cifras de la fecha `hoy`. Con perfil, los pasos "idea"
 * llevan en `tuyo` los montos de la persona; sin perfil van con el ejemplo.
 * Los ejemplos ficticios (módulos 0 y 1) usan `fechaConNormas`: en enero, antes de cargar el decreto, salen con las
 * cifras del año anterior en vez de lanzar. Lo de la persona (módulo 2) usa `hoy` y dice cuando falta una norma.
 */
export function modulosPara(perfil: PerfilFinanciero | null, hoy: string = hoyEnColombia()): Modulo[] {
  const ejemplo = fechaConNormas(hoy);
  return [
    loBasico(ejemplo),
    desprendible(ejemplo),
    primaYCesantias(perfil, hoy),
    planDelMes,
    colchon,
    costoDeuda,
    tarjeta,
    historial,
    siNoPuedoPagar,
    fraudes,
    invertirSimple,
    primeraInversion,
    cripto,
  ];
}

/** Los 13 módulos sin perfil, con las cifras de hoy. */
export const MODULOS: Modulo[] = modulosPara(null);
