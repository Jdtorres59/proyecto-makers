import type { Paso } from '@makers/core';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Apilado, Espacio, Forma, Fuente, Movimiento, useLetraGrande, useTema } from '@/constants/tema';

import { Icono } from './icono';
import { Texto } from './texto';

export type DocumentoConZonas = Extract<Paso, { tipo: 'tocar_zona' }>['documento'];
type Zona = DocumentoConZonas['zonas'][number];

/** A, B, C, D… */
export const letraDeZona = (i: number) => String.fromCharCode(65 + i);

/** Franja de cada zona, en el orden de las tajadas del reparto: se distinguen entre sí en claro y oscuro. */
function useColoresZona() {
  const tema = useTema();
  return [tema.linea, tema.verde, tema.maiz, tema.tajada];
}

export type EstadoZona = 'neutra' | 'bien' | 'casi';
export type EstadoRenglon = 'neutro' | 'revisado' | 'error';

type Props = {
  documento: DocumentoConZonas;
  /**
   * "zonas": cada zona es un botón ("Toca dónde está…"). "renglones": cada renglón es un botón ("Caza el error").
   * Sin función de toque, el documento es solo de lectura.
   */
  tocar: 'zonas' | 'renglones';
  estadoZona?(id: string): EstadoZona;
  estadoRenglon?(id: string): EstadoRenglon;
  /** Ids de las zonas cuyo nombre ya se puede mostrar. Las demás se ven como "Zona A". */
  nombresVisibles: readonly string[];
  alTocarZona?(id: string): void;
  alTocarRenglon?(id: string): void;
  deshabilitado?: boolean;
};

/**
 * Un documento ficticio (por ejemplo el desprendible de Empresa Ejemplo S.A.S.) partido en zonas, dibujado con los
 * tokens del tema y no como imagen: así las zonas se tocan y las cifras cambian con el contenido.
 */
export function DocumentoZonas({ documento, tocar, estadoZona, estadoRenglon, nombresVisibles, alTocarZona, alTocarRenglon, deshabilitado }: Props) {
  const tema = useTema();
  const colores = useColoresZona();
  return (
    <View style={[estilos.hoja, { backgroundColor: tema.papel, borderColor: tema.linea }]}>
      <View style={[estilos.encabezado, { borderBottomColor: tema.linea }]}>
        <Icono nombre="documentos" tamano={18} color={tema.texto} />
        <Texto tipo="cuerpoFuerte" style={{ flex: 1 }}>
          {documento.titulo}
        </Texto>
      </View>
      {documento.zonas.map((z, i) => (
        <ZonaVista
          key={z.id}
          zona={z}
          indice={i}
          color={colores[i % colores.length]}
          tocable={tocar === 'zonas' && !!alTocarZona}
          estado={estadoZona?.(z.id) ?? 'neutra'}
          estadoRenglon={estadoRenglon}
          nombreVisible={nombresVisibles.includes(z.id)}
          alTocar={() => alTocarZona?.(z.id)}
          alTocarRenglon={tocar === 'renglones' ? alTocarRenglon : undefined}
          deshabilitado={deshabilitado}
        />
      ))}
    </View>
  );
}

function ZonaVista({
  zona,
  indice,
  color,
  tocable,
  estado,
  estadoRenglon,
  nombreVisible,
  alTocar,
  alTocarRenglon,
  deshabilitado,
}: {
  zona: Zona;
  indice: number;
  color: string;
  tocable: boolean;
  estado: EstadoZona;
  estadoRenglon?: (id: string) => EstadoRenglon;
  nombreVisible: boolean;
  alTocar(): void;
  alTocarRenglon?: (id: string) => void;
  deshabilitado?: boolean;
}) {
  const tema = useTema();
  const letra = letraDeZona(indice);
  const bien = estado === 'bien';
  const tinta = bien ? tema.sobreVerde : tema.texto;
  const nombre = nombreVisible ? `Zona ${letra} · ${zona.nombre}` : `Zona ${letra}`;
  const contenido = (
    <>
      <View style={[estilos.franja, { backgroundColor: bien ? tema.sobreVerde : color }]} />
      <View style={estilos.cuerpoZona}>
        <View style={estilos.filaZona}>
          <View style={[estilos.letra, { borderColor: tinta }]}>
            <Texto maxFontSizeMultiplier={1.2} tipo="pequeno" color={tinta} style={{ fontFamily: Fuente.negrita }}>
              {letra}
            </Texto>
          </View>
          <Texto tipo="pequeno" role="heading" accessibilityLabel={nombre} color={tinta} style={{ fontFamily: Fuente.negrita, flex: 1 }}>
            {nombreVisible ? zona.nombre : `Zona ${letra}`}
          </Texto>
          {bien ? (
            <Animated.View entering={FadeIn.duration(Movimiento.rapido)}>
              <Icono nombre="check" tamano={18} color={tema.sobreVerde} />
            </Animated.View>
          ) : null}
        </View>
        {zona.renglones.map((r) => (
          <RenglonZona key={r.id} etiqueta={r.etiqueta} valor={r.valor} tinta={tinta} estado={estadoRenglon?.(r.id) ?? 'neutro'} alTocar={alTocarRenglon ? () => alTocarRenglon(r.id) : undefined} deshabilitado={deshabilitado} />
        ))}
      </View>
    </>
  );
  const fondo = bien ? tema.verde : estado === 'casi' ? tema.superficie : 'transparent';
  if (!tocable) {
    return (
      <View style={[estilos.zona, { backgroundColor: fondo, borderTopColor: tema.lineaSuave }]}>
        {contenido}
      </View>
    );
  }
  const resumen = zona.renglones.map((r) => `${r.etiqueta}, ${r.valor}`).join('. ');
  return (
    <Pressable
      onPress={alTocar}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={`${nombre}${bien ? '. Correcta' : estado === 'casi' ? '. No es esta' : ''}. ${resumen}`}
      aria-disabled={!!deshabilitado}
      style={({ pressed }) => [estilos.zona, { backgroundColor: pressed && !deshabilitado ? tema.superficie : fondo, borderTopColor: tema.lineaSuave }]}>
      {contenido}
    </Pressable>
  );
}

function RenglonZona({ etiqueta, valor, tinta, estado, alTocar, deshabilitado }: { etiqueta: string; valor: string; tinta: string; estado: EstadoRenglon; alTocar?: () => void; deshabilitado?: boolean }) {
  const tema = useTema();
  const letraGrande = useLetraGrande();
  // El renglón con el error, ya cazado, se imprime en maíz.
  const color = alTocar && estado === 'error' ? tema.sobreMaiz : tinta;
  const fila = (
    <View style={[estilos.renglon, letraGrande && [Apilado.fila, { gap: 2 }]]}>
      <Texto tipo="pequeno" color={color} style={letraGrande ? undefined : { flex: 1 }}>
        {etiqueta}
      </Texto>
      <Texto tipo="pequeno" esCifra color={color} style={{ fontFamily: Fuente.negrita }}>
        {valor}
      </Texto>
    </View>
  );
  if (!alTocar) return <View accessible accessibilityLabel={`${etiqueta}: ${valor}`}>{fila}</View>;
  const error = estado === 'error';
  return (
    <Pressable
      onPress={alTocar}
      disabled={deshabilitado || estado !== 'neutro'}
      accessibilityRole="button"
      accessibilityLabel={`${etiqueta}: ${valor}${error ? '. Aquí está el error' : estado === 'revisado' ? '. Está bien' : ''}`}
      aria-disabled={deshabilitado || estado !== 'neutro'}
      style={({ pressed }) => [
        estilos.renglonTocable,
        {
          borderColor: error ? tema.linea : tema.lineaSuave,
          borderWidth: error ? Forma.contorno : 1,
          backgroundColor: error ? tema.maiz : pressed ? tema.superficie : 'transparent',
          // 0,7 como las opciones descartadas: se sigue leyendo.
          opacity: estado === 'revisado' ? 0.7 : 1,
        },
      ]}>
      {fila}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  hoja: { borderWidth: Forma.contorno, borderRadius: Forma.radio, overflow: 'hidden' },
  encabezado: { flexDirection: 'row', alignItems: 'center', gap: Espacio.s, paddingHorizontal: Espacio.m, paddingVertical: Espacio.s, borderBottomWidth: Forma.contorno },
  zona: { flexDirection: 'row', borderTopWidth: 1, minHeight: Forma.tactil },
  franja: { width: 6 },
  cuerpoZona: { flex: 1, paddingHorizontal: Espacio.m, paddingVertical: Espacio.s, gap: Espacio.xs },
  filaZona: { flexDirection: 'row', alignItems: 'center', gap: Espacio.s },
  letra: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  renglon: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Espacio.m },
  renglonTocable: { minHeight: 44, justifyContent: 'center', borderRadius: Forma.radioChico, paddingHorizontal: Espacio.s },
});
