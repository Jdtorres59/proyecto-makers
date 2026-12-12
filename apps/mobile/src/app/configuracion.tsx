import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/aviso';
import { Boton } from '@/components/boton';
import { Entrada } from '@/components/entrada';
import { Hoja } from '@/components/hoja';
import { Icono } from '@/components/icono';
import { Luca } from '@/components/luca';
import { Cabecera, Pantalla } from '@/components/pantalla';
import { Texto } from '@/components/texto';
import { Espacio, Forma, useTema } from '@/constants/tema';
import { APARIENCIA_DISPONIBLE, type Apariencia, aparienciaGuardada, cambiarApariencia } from '@/lib/apariencia';
import { useLuca } from '@/lib/datos/contexto';
import { comoProblema, type ProblemaLuca } from '@/lib/datos/errores';
import { haptica } from '@/lib/haptica';
import { useSesion } from '@/lib/sesion';

const OPCIONES: { valor: Apariencia; titulo: string; detalle: string }[] = [
  { valor: 'auto', titulo: 'Automático', detalle: 'Sigo a tu teléfono: si lo pones oscuro, yo también.' },
  { valor: 'claro', titulo: 'Clara', detalle: 'Siempre en papel claro.' },
  { valor: 'oscuro', titulo: 'Oscura', detalle: 'Siempre en tinta oscura.' },
];

/** "Versión 1.0.0 · build 3 · actualización a1b2c3d4": dice qué tiene instalado cada persona que prueba. */
function versionInstalada() {
  const partes = [`Versión ${Constants.expoConfig?.version ?? '?'}`];
  const build = Platform.OS === 'ios' ? Constants.platform?.ios?.buildNumber : Platform.OS === 'android' ? Constants.platform?.android?.versionCode : null;
  if (build) partes.push(`build ${build}`);
  // En desarrollo (Expo Go) el id es el del servidor local, no una actualización real.
  if (!__DEV__ && Updates.isEnabled && Updates.updateId && !Updates.isEmbeddedLaunch) partes.push(`actualización ${Updates.updateId.slice(0, 8)}`);
  return partes.join(' · ');
}

/** Configuración: cómo se ve Luca, tu cuenta y qué versión tienes. */
export default function Configuracion() {
  const tema = useTema();
  const { borrarTodo, borrarCuenta, demo } = useLuca();
  const { salir } = useSesion();
  const [apariencia, setApariencia] = useState<Apariencia>(aparienciaGuardada);
  const [borrando, setBorrando] = useState(false);
  const [problemaBorrar, setProblemaBorrar] = useState<ProblemaLuca | null>(null);
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const [confirmarCuenta, setConfirmarCuenta] = useState(false);
  const [borrandoCuenta, setBorrandoCuenta] = useState(false);
  const [problemaCuenta, setProblemaCuenta] = useState<ProblemaLuca | null>(null);

  const elegir = (a: Apariencia) => {
    if (a === apariencia) return;
    haptica.eleccion();
    setApariencia(a);
    cambiarApariencia(a);
  };

  return (
    <Pantalla cabecera={<Cabecera />}>
      <Entrada indice={0}>
        <Texto tipo="titulo">Configuración</Texto>
      </Entrada>

      {APARIENCIA_DISPONIBLE ? (
        <Entrada indice={1} style={{ gap: Espacio.xs }}>
          <Texto tipo="titulo3" role="heading">
            Cómo me ves
          </Texto>
          <View accessibilityRole="radiogroup" accessibilityLabel="Cómo me ves" style={[estilos.grupo, { borderColor: tema.linea, backgroundColor: tema.papel }]}>
            {OPCIONES.map((o, i) => {
              const sel = apariencia === o.valor;
              return (
                <Pressable
                  key={o.valor}
                  onPress={() => elegir(o.valor)}
                  accessibilityRole="radio"
                  aria-checked={sel}
                  accessibilityLabel={`${o.titulo}. ${o.detalle}`}
                  style={({ pressed }) => [estilos.fila, i > 0 && { borderTopWidth: 1, borderTopColor: tema.lineaSuave }, pressed && { backgroundColor: tema.superficie }]}>
                  <View style={[estilos.radio, { borderColor: tema.linea, backgroundColor: sel ? tema.maiz : 'transparent' }]}>
                    {sel ? <Icono nombre="check" tamano={14} color={tema.sobreMaiz} /> : null}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Texto tipo="cuerpoFuerte">{o.titulo}</Texto>
                    <Texto tipo="pequeno" suave>
                      {o.detalle}
                    </Texto>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Entrada>
      ) : null}

      <Entrada indice={2} style={{ gap: Espacio.xs }}>
        <Texto tipo="titulo3" role="heading">
          Tu cuenta
        </Texto>
        <Boton titulo={demo ? 'Salir de la demostración' : 'Cerrar sesión'} variante="texto" onPress={salir} />
        <Boton titulo="Borrar todo lo que sé" variante="texto" onPress={() => setConfirmarBorrar(true)} />
        <Boton titulo="Borrar mi cuenta" variante="texto" onPress={() => (setProblemaCuenta(null), setConfirmarCuenta(true))} />
      </Entrada>

      <Entrada indice={3}>
        <Texto tipo="pequeno" suave style={{ textAlign: 'center' }} selectable>
          {versionInstalada()}
        </Texto>
      </Entrada>

      <Hoja visible={confirmarBorrar} alCerrar={() => setConfirmarBorrar(false)} titulo="¿Borro todo lo que sé?">
        <View style={estilos.aviso}>
          <Luca pose="atento" tamano={72} gesto="quieto" />
          <Texto style={{ flex: 1 }}>Tus documentos, tus respuestas, tus lecciones y tus planes. No se puede deshacer. Tu cuenta se queda.</Texto>
        </View>
        <Boton titulo="Mejor no" onPress={() => setConfirmarBorrar(false)} />
        {problemaBorrar ? <Aviso texto={problemaBorrar.mensaje} /> : null}
        <Boton
          titulo="Sí, borrar todo"
          variante="texto"
          cargando={borrando}
          onPress={async () => {
            haptica.firme();
            setBorrando(true);
            setProblemaBorrar(null);
            try {
              await borrarTodo();
              setConfirmarBorrar(false);
            } catch (e) {
              setProblemaBorrar(comoProblema(e));
            } finally {
              setBorrando(false);
            }
          }}
        />
      </Hoja>

      <Hoja visible={confirmarCuenta} alCerrar={() => setConfirmarCuenta(false)} titulo="¿Borro tu cuenta?">
        <View style={estilos.aviso}>
          <Luca pose="atento" tamano={72} gesto="quieto" />
          <Texto style={{ flex: 1 }}>
            {demo
              ? 'Estás en la demostración: no hay cuenta que borrar. Salgo y los datos de prueba se van.'
              : 'Tu cuenta y todo lo que sé de ti: documentos, respuestas, lecciones y planes. No se puede deshacer. Si vuelves, empiezas de cero.'}
          </Texto>
        </View>
        <Boton titulo="Mejor no" onPress={() => setConfirmarCuenta(false)} />
        {problemaCuenta ? <Aviso texto={problemaCuenta.mensaje} /> : null}
        <Boton
          titulo={demo ? 'Salir de la demostración' : 'Sí, borrar mi cuenta'}
          variante="texto"
          cargando={borrandoCuenta}
          onPress={async () => {
            haptica.firme();
            if (demo) return salir();
            setBorrandoCuenta(true);
            setProblemaCuenta(null);
            try {
              await borrarCuenta();
              await salir(); // sin sesión, el layout vuelve al login
            } catch (e) {
              setProblemaCuenta(comoProblema(e));
              setBorrandoCuenta(false);
            }
          }}
        />
      </Hoja>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  grupo: { borderWidth: Forma.contorno, borderRadius: Forma.radio, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m, paddingHorizontal: Espacio.l, paddingVertical: Espacio.m, minHeight: 64 },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m },
});
