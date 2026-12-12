import { formatearCOP, INSIGNIAS, netoDelPerfil } from '@makers/core';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/boton';
import { Entrada } from '@/components/entrada';
import { HojaNueva } from '@/components/gotas';
import { BurbujaLuca, Ilustracion } from '@/components/luca';
import { Pantalla } from '@/components/pantalla';
import { Tarjeta } from '@/components/tarjeta';
import { Texto } from '@/components/texto';
import { acento, Espacio, useTema } from '@/constants/tema';
import type { NombreAsset } from '@/lib/assets';
import { moduloTerminado, nucleo, useLuca } from '@/lib/datos/contexto';

/**
 * Cierre del módulo (sección 7 del documento del Módulo 1), después de aprobar el reto: la hoja que brota, lo que dice
 * Luca, el resumen (gotas ganadas en el módulo, insignia y neto guardado) y el botón al módulo siguiente. Los números
 * de la ronda llegan de la pantalla del reto; abierta desde el módulo, el resumen va sin las gotas.
 */
export default function CierreModulo() {
  const params = useLocalSearchParams<{ modulo: string; gotas?: string; ganadas?: string; aciertos?: string; de?: string; nueva?: string }>();
  const { modulos, progreso, perfil, hoy } = useLuca();
  const modulo = modulos.find((m) => m.id === params.modulo);
  if (!modulo) return null;
  const siguiente = modulos.find((m) => m.orden === modulo.orden + 1);
  const gotas = params.gotas !== undefined ? Number(params.gotas) : null;
  const ganadas = Number(params.ganadas ?? 0);
  // "Tu primera hoja": este es el único módulo del núcleo terminado.
  const terminados = nucleo(modulos).filter((m) => moduloTerminado(m, progreso));
  const primera = terminados.length === 1 && terminados[0]!.id === modulo.id;
  // Mi neto: se calcula con core del bruto guardado (mi_bruto), no se guarda aparte.
  const neto = netoDelPerfil(perfil?.salario ?? null, hoy);
  const insignia = INSIGNIAS[modulo.id] ?? `La medalla de ${modulo.titulo.toLowerCase()}`;

  const pie = (
    <>
      {siguiente ? (
        <Boton
          titulo={`Ir al módulo ${siguiente.orden}`}
          accessibilityLabel={`Ir al módulo ${siguiente.orden}: ${siguiente.titulo}`}
          onPress={() => router.replace({ pathname: '/modulo/[id]', params: { id: siguiente.id } })}
        />
      ) : null}
      <Boton titulo="Volver al inicio" variante="texto" onPress={() => router.dismissTo('/')} />
    </>
  );

  return (
    <Pantalla pie={pie}>
      <Entrada indice={0} style={{ marginTop: Espacio.l }}>
        <HojaNueva primera={primera} />
      </Entrada>
      {params.aciertos && params.de ? (
        <Entrada indice={1}>
          <Texto tipo="titulo2" style={[{ textAlign: 'center' }, acento]}>
            Aprobaste el reto con {params.aciertos} de {params.de}
          </Texto>
        </Entrada>
      ) : null}
      {modulo.cierre ? (
        <Entrada indice={2}>
          <BurbujaLuca texto={modulo.cierre} pose="celebra" />
        </Entrada>
      ) : null}
      <Entrada indice={3}>
        <Tarjeta style={{ gap: Espacio.m }}>
          <Texto tipo="titulo3" role="heading">
            Tu resumen
          </Texto>
          {gotas !== null ? (
            <Fila etiqueta="Gotas ganadas en el módulo" valor={`${gotas} 💧`} detalle={ganadas > 0 ? `${ganadas} de ellas por el reto` : undefined} />
          ) : null}
          <View style={estilos.insignia} accessible accessibilityLabel={`Insignia: ${insignia}`}>
            <Ilustracion nombre={`medallas/${modulo.medalla}` as NombreAsset} ancho={64} />
            <View style={{ flex: 1 }}>
              <Texto tipo="pequeno" suave>
                {params.nueva === '1' ? 'Insignia nueva' : 'Tu insignia'}
              </Texto>
              <Texto tipo="cuerpoFuerte" style={acento}>
                {insignia}
              </Texto>
            </View>
          </View>
          <Fila
            etiqueta="Tu neto guardado"
            valor={neto !== null ? formatearCOP(neto) : 'Sin guardar'}
            detalle={neto !== null ? `Con un bruto de ${formatearCOP(perfil!.salario!)}. Lo usamos en tu plan del mes.` : 'Lo calculas en la lección 5 con "Tu neto".'}
          />
        </Tarjeta>
      </Entrada>
      {siguiente ? (
        <Entrada indice={4}>
          <Texto tipo="pequeno" suave style={{ textAlign: 'center' }}>
            Lo que viene: {siguiente.titulo.toLowerCase()}.
          </Texto>
        </Entrada>
      ) : null}
    </Pantalla>
  );
}

function Fila({ etiqueta, valor, detalle }: { etiqueta: string; valor: string; detalle?: string }) {
  const tema = useTema();
  return (
    <View style={[estilos.fila, { borderTopColor: tema.lineaSuave }]} accessible accessibilityLabel={`${etiqueta}: ${valor}${detalle ? `. ${detalle}` : ''}`}>
      <View style={estilos.filaEntre}>
        <Texto tipo="pequeno" suave style={{ flex: 1 }}>
          {etiqueta}
        </Texto>
        <Texto tipo="titulo3" esCifra>
          {valor}
        </Texto>
      </View>
      {detalle ? (
        <Texto tipo="pequeno" suave>
          {detalle}
        </Texto>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  insignia: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m },
  fila: { borderTopWidth: 1, paddingTop: Espacio.m, gap: 2 },
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Espacio.m },
});
