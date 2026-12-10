import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Boton } from '@/components/boton';
import { Entrada } from '@/components/entrada';
import { HojaSubir } from '@/components/hoja-subir';
import { Icono } from '@/components/icono';
import { BurbujaLuca, Ilustracion } from '@/components/luca';
import { Pantalla } from '@/components/pantalla';
import { Tarjeta } from '@/components/tarjeta';
import { Texto } from '@/components/texto';
import { Espacio, Forma, Fuente, Movimiento, useLetraGrande, useTema } from '@/constants/tema';
import type { NombreIcono } from '@/lib/assets';
import { useLuca } from '@/lib/datos/contexto';
import { haptica } from '@/lib/haptica';

const PROMESA: { icono: NombreIcono; texto: string }[] = [
  { icono: 'candado', texto: 'Guardo solo lo que me muestres, para explicarte y calcular tus fechas.' },
  { icono: 'check', texto: 'Nunca te pido claves del banco ni vendo tus datos.' },
  { icono: 'eliminar', texto: 'Lo borras todo cuando quieras, desde Configuración.' },
];

/**
 * Al terminar el Módulo 0 o al tocar "Saltar": la invitación a dar los números, la promesa de datos y tres
 * caminos. Los tres siguen a las preguntas y a "Listo", que marca la bienvenida como terminada.
 */
export default function Transicion() {
  const tema = useTema();
  const { demo, elegirArchivo, registrarEvento } = useLuca();
  const [hojaSubir, setHojaSubir] = useState(false);
  const escoger = (camino: 'subir' | 'contar' | 'despues') => registrarEvento({ name: 'transicion_camino', properties: { camino } });

  return (
    <Pantalla>
      <Entrada indice={0}>
        <Texto tipo="titulo">Ahora, tus números</Texto>
      </Entrada>
      <Entrada indice={1}>
        <BurbujaLuca
          pose="muestra"
          tamanoLuca={64}
          texto="Cada contrato, cada sueldo y cada deuda es distinto. Con tus números, lo que sigue es sobre ti: tu prima, tus fechas, tus decisiones."
        />
      </Entrada>
      <Entrada indice={2}>
        <Tarjeta variante="superficie" style={{ gap: Espacio.m }}>
          <Texto tipo="pequeno" style={{ fontFamily: Fuente.negrita }}>
            Lo que te prometo
          </Texto>
          {PROMESA.map((p) => (
            <View key={p.icono} style={estilos.promesa}>
              <Icono nombre={p.icono} tamano={18} color={tema.texto} />
              <Texto tipo="pequeno" style={{ flex: 1 }}>
                {p.texto}
              </Texto>
            </View>
          ))}
        </Tarjeta>
      </Entrada>

      <View style={estilos.opciones}>
        <Entrada indice={3}>
          <Opcion
            titulo="Subir mi desprendible"
            detalle="Una foto o el PDF. Lo leo en segundos."
            principal
            onPress={() => setHojaSubir(true)}
            ilustracion={<Ilustracion nombre="objetos/desprendible" ancho={64} />}
          />
        </Entrada>
        <Entrada indice={4}>
          <Opcion
            titulo="Contarte mis números"
            detalle="Salario, día de pago, fecha de ingreso y empresa."
            onPress={() => (escoger('contar'), router.push({ pathname: '/confirmar', params: { contar: '1' } }))}
            ilustracion={<Icono nombre="editar" tamano={28} />}
          />
        </Entrada>
        <Entrada indice={5}>
          <Boton
            titulo="Después"
            variante="texto"
            accessibilityLabel="Después. Entrar sin dar mis números"
            onPress={() => (escoger('despues'), router.push('/preguntas'))}
          />
        </Entrada>
      </View>

      <HojaSubir
        visible={hojaSubir}
        alCerrar={() => setHojaSubir(false)}
        titulo="Sube tu desprendible"
        texto="El de este mes o el último que tengas."
        demo={demo}
        alElegir={(archivo) => (escoger('subir'), elegirArchivo(archivo), router.push('/leyendo'))}
      />
    </Pantalla>
  );
}

type OpcionProps = { titulo: string; detalle: string; principal?: boolean; ilustracion?: ReactNode; onPress(): void };

/** Camino grande. El principal lleva la sombra sólida y se hunde al tocarlo. */
function Opcion({ titulo, detalle, principal, ilustracion, onPress }: OpcionProps) {
  const tema = useTema();
  const letraGrande = useLetraGrande();
  const bajada = useSharedValue(0);
  const animado = useAnimatedStyle(() => ({ transform: [{ translateY: bajada.value }] }));
  return (
    <Pressable
      onPress={() => (haptica.toque(), onPress())}
      onPressIn={() => bajada.set(withSpring(Forma.sombra, Movimiento.resorteVivo))}
      onPressOut={() => bajada.set(withSpring(0, Movimiento.resorteVivo))}
      accessibilityRole="button"
      accessibilityLabel={`${titulo}. ${detalle}`}
      style={{ paddingBottom: Forma.sombra }}>
      <View style={[estilos.sombra, { backgroundColor: tema.linea }]} />
      <Animated.View style={[estilos.opcion, { backgroundColor: principal ? tema.papel : tema.superficie, borderColor: tema.linea }, animado]}>
        <View style={{ flex: 1, gap: 4 }}>
          <Texto tipo="titulo3">{titulo}</Texto>
          <Texto tipo="pequeno" suave>
            {detalle}
          </Texto>
        </View>
        {letraGrande ? null : ilustracion}
        <Icono nombre="flecha" tamano={22} />
      </Animated.View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  promesa: { flexDirection: 'row', gap: Espacio.s, alignItems: 'flex-start' },
  opciones: { gap: Espacio.m },
  opcion: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.l, flexDirection: 'row', alignItems: 'center', gap: Espacio.m, minHeight: 88 },
  sombra: { position: 'absolute', left: 0, right: 0, top: Forma.sombra, bottom: 0, borderRadius: Forma.radio },
});
