import { type PreguntaDeReto, respuestaDeRetoEsCorrecta } from '@makers/core';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Espacio, Movimiento } from '@/constants/tema';
import { haptica } from '@/lib/haptica';

import { DocumentoZonas, type EstadoRenglon } from './documento-zonas';
import { Entrada } from './entrada';
import { BurbujaLuca } from './luca';
import { conCifras, Nota, textoCasi } from './nota';
import { Opcion } from './pasos';
import { Texto } from './texto';

const aparece = FadeInDown.springify().damping(Movimiento.resorte.damping);

/**
 * Una pregunta del reto final. A diferencia de las lecciones, se responde una sola vez: la primera respuesta es la que
 * cuenta (la califica la API con el contenido). Después Luca dice por qué, acierte o no, y se sigue con la próxima.
 * `respuesta` es el id elegido (opción o renglón), o null mientras no responde.
 */
export function PreguntaReto({ pregunta, respuesta, alResponder }: { pregunta: PreguntaDeReto; respuesta: string | null; alResponder(id: string): void }) {
  const { paso } = pregunta;
  const respondida = respuesta !== null;
  const bien = respondida && respuestaDeRetoEsCorrecta(paso, respuesta);
  const responder = (id: string) => {
    if (respondida) return;
    if (respuestaDeRetoEsCorrecta(paso, id)) haptica.logro();
    else haptica.firme();
    alResponder(id);
  };

  if (paso.tipo === 'opcion_multiple') {
    return (
      <View style={estilos.columna}>
        <Entrada indice={0}>
          <BurbujaLuca texto={conCifras(paso.pregunta)} pose="piensa" />
        </Entrada>
        <Entrada indice={1} style={{ gap: Espacio.s }}>
          {paso.opciones.map((o) => (
            <Opcion
              key={o.id}
              texto={o.texto}
              // Al responder mal, se marca también la correcta: sin otro intento, la persona ve cuál era.
              estado={respondida && o.id === paso.correcta ? 'bien' : respondida && o.id === respuesta ? 'mal' : 'neutra'}
              deshabilitada={respondida}
              alTocar={() => responder(o.id)}
            />
          ))}
        </Entrada>
        {respondida ? (
          <Animated.View key={respuesta} entering={aparece}>
            <Nota bien={bien} texto={bien ? paso.siAcierta : paso.siFalla} />
          </Animated.View>
        ) : null}
      </View>
    );
  }

  if (paso.tipo === 'tocar_zona' && paso.modo === 'error') {
    const renglon = (id: string) => paso.documento.zonas.flatMap((z) => z.renglones).find((r) => r.id === id);
    const estado = (id: string): EstadoRenglon => (respondida && id === paso.error.renglon ? 'error' : respondida && id === respuesta ? 'revisado' : 'neutro');
    const nota = !respondida
      ? null
      : bien
        ? `¡Lo cazaste! ${paso.error.explicacion}`
        : textoCasi(`"${renglon(respuesta)?.etiqueta ?? ''}" está bien.`, `El error estaba en "${renglon(paso.error.renglon)?.etiqueta ?? ''}": ${paso.error.explicacion}`);
    return (
      <View style={estilos.columnaJunta}>
        <Entrada indice={0}>
          <BurbujaLuca texto={conCifras(paso.pregunta)} pose="lee" />
        </Entrada>
        {nota ? (
          <Animated.View key={respuesta} entering={aparece}>
            <Nota bien={bien} texto={nota} bajar={false} />
          </Animated.View>
        ) : (
          <Texto tipo="pequeno" suave style={{ textAlign: 'center' }}>
            Toca el renglón que tiene el error. Solo cuenta el primer toque.
          </Texto>
        )}
        <Entrada indice={1}>
          <DocumentoZonas
            documento={paso.documento}
            tocar="renglones"
            nombresVisibles={paso.documento.zonas.map((z) => z.id)}
            estadoRenglon={estado}
            alTocarRenglon={responder}
            deshabilitado={respondida}
          />
        </Entrada>
      </View>
    );
  }
  return null;
}

const estilos = StyleSheet.create({
  columna: { gap: Espacio.xl },
  columnaJunta: { gap: Espacio.m },
});
