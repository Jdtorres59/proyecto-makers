import type { Paso } from '@makers/core';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Espacio, Forma, Fuente, Movimiento, useTema } from '@/constants/tema';
import { useLuca } from '@/lib/datos/contexto';
import { haptica } from '@/lib/haptica';

import { Boton } from './boton';
import { Entrada } from './entrada';
import { Icono } from './icono';
import { BurbujaLuca } from './luca';
import { Nota } from './nota';
import { Tarjeta } from './tarjeta';
import { Texto } from './texto';

type De<T extends Paso['tipo']> = { paso: Extract<Paso, { tipo: T }>; alListo(): void };

/** Llama alListo al montar: ni la lista ni el bonus bloquean seguir. */
function useListoAlMontar(alListo: () => void) {
  useEffect(() => {
    alListo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * "5 cosas que reviso cada mes" (lección 4): la lista numerada y "Guardar en mi perfil". Se guarda que la persona
 * guardó la lista (POST /checklists/:id/guardar; en "Probar sin cuenta", en la memoria de la muestra). No bloquea seguir.
 */
export function Checklist({ paso, alListo }: De<'checklist'>) {
  const tema = useTema();
  const { checklists, guardarChecklist } = useLuca();
  useListoAlMontar(alListo);
  const [estado, setEstado] = useState<'nada' | 'guardando' | 'error'>('nada');
  const guardada = checklists.includes(paso.id);
  const guardar = async () => {
    haptica.toque();
    setEstado('guardando');
    const ok = await guardarChecklist(paso.id);
    if (ok) haptica.logro();
    setEstado(ok ? 'nada' : 'error');
  };
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.texto} pose="muestra" />
      </Entrada>
      <Entrada indice={1}>
        <Tarjeta style={{ gap: Espacio.m }}>
          <Texto tipo="titulo3" role="heading">
            {paso.titulo}
          </Texto>
          {paso.items.map((item, i) => (
            <View key={item.id} style={estilos.item} accessible accessibilityLabel={`${i + 1}. ${item.texto}`}>
              <View style={[estilos.numero, { borderColor: tema.linea, backgroundColor: guardada ? tema.verde : tema.superficie }]}>
                {guardada ? (
                  <Icono nombre="check" tamano={16} color={tema.sobreVerde} />
                ) : (
                  <Texto tipo="pequeno" esCifra maxFontSizeMultiplier={1.2} style={{ fontFamily: Fuente.negrita }}>
                    {i + 1}
                  </Texto>
                )}
              </View>
              <Texto style={{ flex: 1 }}>{item.texto}</Texto>
            </View>
          ))}
        </Tarjeta>
      </Entrada>
      <Entrada indice={2}>
        {guardada ? (
          <Animated.View entering={FadeInDown.duration(Movimiento.medio)}>
            <Nota bien texto="Guardada en tu perfil. Te la recuerdo cuando llegue tu próximo desprendible." />
          </Animated.View>
        ) : (
          <View style={{ gap: Espacio.s }}>
            <Boton
              titulo="Guardar en mi perfil"
              variante="secundario"
              cargando={estado === 'guardando'}
              icono={<Icono nombre="check" tamano={20} color={tema.sobreVerde} />}
              onPress={guardar}
            />
            {estado === 'error' ? (
              <Texto tipo="pequeno" suave accessibilityLiveRegion="polite">
                No pude guardarla. Revisa tu conexión y vuelve a intentarlo; también puedes seguir y guardarla luego.
              </Texto>
            ) : null}
          </View>
        )}
      </Entrada>
    </View>
  );
}

/**
 * Función premium que todavía no existe (lección 5: "Sube tu desprendible y lo leo contigo"): se ve con candado y
 * "Pronto", el botón está apagado y no bloquea terminar la lección.
 */
export function Premium({ paso, alListo }: De<'premium'>) {
  const tema = useTema();
  useListoAlMontar(alListo);
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <Tarjeta variante="superficie" style={{ gap: Espacio.m }}>
          <View style={estilos.fila}>
            <View style={[estilos.candado, { borderColor: tema.linea, backgroundColor: tema.papel }]}>
              <Icono nombre="candado" tamano={22} color={tema.texto} />
            </View>
            <View style={[estilos.sello, { borderColor: tema.linea, backgroundColor: tema.papel }]}>
              <Texto tipo="pequeno" style={{ fontFamily: Fuente.negrita }}>
                Premium · Pronto
              </Texto>
            </View>
          </View>
          <Texto tipo="titulo3" role="heading">
            {paso.titulo}
          </Texto>
          <Texto>{paso.texto}</Texto>
          {/* Apagado pero legible: borde punteado y texto en tinta (no se baja la opacidad, el texto sigue en 13:1). */}
          <View
            accessible
            accessibilityRole="button"
            aria-disabled
            accessibilityState={{ disabled: true }}
            accessibilityLabel={`${paso.boton}. Función premium, disponible pronto`}
            style={[estilos.apagado, { borderColor: tema.linea, backgroundColor: tema.papel }]}>
            <Icono nombre="candado" tamano={20} color={tema.texto} />
            <Texto tipo="boton">{paso.boton}</Texto>
          </View>
          <Texto tipo="pequeno" suave>
            No hace falta para terminar la lección. Toca Seguir cuando quieras.
          </Texto>
        </Tarjeta>
      </Entrada>
    </View>
  );
}

const estilos = StyleSheet.create({
  columna: { gap: Espacio.xl },
  fila: { flexDirection: 'row', alignItems: 'center', gap: Espacio.s },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: Espacio.m },
  numero: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  candado: { width: 40, height: 40, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  apagado: { minHeight: Forma.tactil, borderWidth: Forma.contorno, borderStyle: 'dashed', borderRadius: Forma.radio, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Espacio.s, paddingHorizontal: Espacio.l },
  sello: { paddingHorizontal: Espacio.s, paddingVertical: 4, borderRadius: 6, borderWidth: 2 },
});
