// Hoja de contacto del Módulo 1 y maqueta del desprendible de ejemplo, en claro y en oscuro.
//   node hoja_m1.cjs     (o python3 modulo1.py hoja)
// Escribe ../modulo1-hoja.png y ../desprendible-ejemplo.png; `python3 modulo1.py hoja` los pasa a WebP.
// La tipografía sale de LUCA_FUENTES (carpeta con BricolageGrotesque-Regular.ttf y -Bold.ttf); si falta, usa sans-serif.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const AQUI = __dirname;
const ASSETS = path.resolve(AQUI, '../../../../apps/mobile/assets');
const SALIDA = path.resolve(AQUI, '..');
const FUENTES = process.env.LUCA_FUENTES || '/mnt/skills/examples/canvas-design/canvas-fonts';

const T = {
  claro: { fondo: '#F6EEDC', papel: '#FFFBF0', superficie: '#EEDFC0', texto: '#2A2219', suave: '#5E4E3A', linea: '#2A2219', lineaSuave: '#D9C8A6', maiz: '#D99A2B', verde: '#3F6E40', tajada: '#A8740A' },
  oscuro: { fondo: '#1D1812', papel: '#2A2219', superficie: '#33291E', texto: '#F6EEDC', suave: '#C8B99C', linea: '#F6EEDC', lineaSuave: '#45392A', maiz: '#D99A2B', verde: '#8CC08C', tajada: '#F2BE22' },
};

const uri = (f) => 'data:' + (f.endsWith('.svg') ? 'image/svg+xml' : 'image/webp') + ';base64,' + fs.readFileSync(path.join(ASSETS, f)).toString('base64');
const fuente = (archivo) => {
  const p = path.join(FUENTES, archivo);
  return fs.existsSync(p) ? `url(data:font/ttf;base64,${fs.readFileSync(p).toString('base64')})` : 'local("sans-serif")';
};

const ESCENAS = ['m1-cuanto-llega', 'm1-a-donde-van', 'm1-excepciones', 'm1-linea-por-linea', 'm1-tu-neto'];

// El desprendible ficticio (documento "Módulo 1: Tu desprendible", pantalla 4.2). Sin NIT ni marca reales.
const ZONAS = [
  { letra: 'A', nombre: 'Encabezado', color: 'linea', renglones: [['Empresa', 'Empresa Ejemplo S.A.S.'], ['Cargo', 'Analista'], ['Período', '1 al 30 del mes'], ['Días trabajados', '30']] },
  { letra: 'B', nombre: 'Devengados (lo que ganas)', color: 'verde', renglones: [['Salario básico', '$4.000.000'], ['Auxilio de transporte', '$0 (no aplica)'], ['Total devengado', '$4.000.000', true]] },
  { letra: 'C', nombre: 'Deducciones (lo que se descuenta)', color: 'maiz', renglones: [['Salud 4 %', '$160.000'], ['Pensión 4 %', '$160.000'], ['Total deducciones', '$320.000', true]] },
  { letra: 'D', nombre: 'Totales', color: 'tajada', renglones: [['Neto a pagar', '$3.680.000', true]] },
];

function desprendible(t) {
  return `<div class="doc" style="background:${t.papel};border-color:${t.linea};box-shadow:0 4px 0 ${t.linea}">
    <div class="doc-tit" style="color:${t.texto}">Desprendible de pago</div>
    ${ZONAS.map((z) => `<div class="zona" style="border-color:${t.lineaSuave};border-left-color:${t[z.color]}">
      <div class="zona-tit" style="color:${t.suave}"><span class="letra" style="background:${t[z.color]};color:${z.color === 'linea' || z.color === 'verde' ? t.fondo : '#2A2219'}">${z.letra}</span>${z.nombre}</div>
      ${z.renglones.map(([e, v, fuerte]) => `<div class="renglon" style="color:${t.texto};${fuerte ? 'font-weight:800' : ''}"><span>${e}</span><span class="cifra">${v}</span></div>`).join('')}
    </div>`).join('')}
  </div>`;
}

function telefono(t, escena) {
  return `<div class="tel" style="background:${t.fondo};border-color:${t.linea}">
    <img class="tel-escena" src="${uri(`escenas/${escena}.webp`)}">
    <div class="panel" style="background:${t.fondo};border-color:${t.linea};box-shadow:0 3px 0 ${t.linea}">
      <div style="color:${t.texto};font-weight:800;font-size:17px;letter-spacing:-.04em">¿Cuánto crees que te llega?</div>
      <div style="color:${t.suave};font-size:13px;margin-top:6px">Te ofrecen $4.000.000 al mes. ¿Cuánto cae de verdad a tu cuenta?</div>
    </div>
  </div>`;
}

function mitad(modo) {
  const t = T[modo], o = modo === 'oscuro' ? '-oscuro' : '';
  const vect = ['gota', 'gota-cae-1', 'gota-cae-2', 'gota-cae-3', 'hoja-brote-1', 'hoja-brote-2', 'hoja-brote-3', 'hoja-brote-4', 'hoja'];
  return `<section style="background:${t.fondo};color:${t.texto}">
    <h2>Módulo 1 · Tu desprendible · ${modo}</h2>
    <div class="escenas">${ESCENAS.map((e) => `<figure><img src="${uri(`escenas/${e}.webp`)}"><figcaption style="color:${t.suave}">escenas/${e}</figcaption></figure>`).join('')}</div>
    <div class="fila">
      <div class="vect">${vect.map((v) => `<figure><img src="${uri(`grabado/${v}${o}.svg`)}"><figcaption style="color:${t.suave}">${v}</figcaption></figure>`).join('')}</div>
    </div>
    <div class="fila abajo">${desprendible(t)}${telefono(t, 'm1-cuanto-llega')}${telefono(t, 'm1-excepciones')}${telefono(t, 'm1-linea-por-linea')}</div>
  </section>`;
}

const CSS = `
@font-face{font-family:B;font-weight:400;src:${fuente('BricolageGrotesque-Regular.ttf')}}
@font-face{font-family:B;font-weight:800;src:${fuente('BricolageGrotesque-Bold.ttf')}}
*{box-sizing:border-box}body{margin:0;font-family:B,sans-serif;width:2400px}
section{padding:40px 48px}h2{margin:0 0 24px;font-size:28px;letter-spacing:-.04em}
figure{margin:0;text-align:center}figcaption{font-size:14px;margin-top:6px}
.escenas{display:grid;grid-template-columns:repeat(5,1fr);gap:24px;align-items:end}.escenas img{width:100%;height:270px;object-fit:contain}
.fila{margin-top:32px}.vect{display:flex;gap:40px;align-items:end}.vect img{height:96px}
.abajo{display:flex;gap:56px;align-items:flex-start}
.doc{width:420px;border:2.5px solid;border-radius:10px;padding:18px}
.doc-tit{font-weight:800;font-size:20px;letter-spacing:-.04em;margin-bottom:12px}
.zona{border:1px solid;border-left:6px solid;border-radius:8px;padding:10px 12px;margin-top:10px}
.zona-tit{font-size:13px;display:flex;align-items:center;gap:8px;margin-bottom:6px}
.letra{width:22px;height:22px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:13px}
.renglon{display:flex;justify-content:space-between;font-size:15px;padding:3px 0}.cifra{font-variant-numeric:tabular-nums}
.tel{width:300px;height:560px;border:2.5px solid;border-radius:28px;overflow:hidden;position:relative;padding:0 14px}
.tel-escena{position:absolute;left:0;top:44px;width:300px;height:180px;object-fit:contain}
.panel{position:absolute;left:14px;right:14px;top:${44 + 180 * 0.88}px;border:2.5px solid;border-radius:10px;padding:16px}
`;

(async () => {
  const nav = await chromium.launch();
  const pag = await nav.newPage({ viewport: { width: 2400, height: 800 }, deviceScaleFactor: 1 });
  await pag.setContent(`<html><head><style>${CSS}</style></head><body>${mitad('claro')}${mitad('oscuro')}</body></html>`);
  await pag.evaluate(() => document.fonts.ready);
  await pag.screenshot({ path: path.join(SALIDA, 'modulo1-hoja.png'), fullPage: true });
  await pag.setViewportSize({ width: 1000, height: 800 });
  await pag.setContent(`<html><head><style>${CSS} body{width:auto;display:flex}</style></head><body>
    <section style="background:${T.claro.fondo}">${desprendible(T.claro)}</section><section style="background:${T.oscuro.fondo}">${desprendible(T.oscuro)}</section></body></html>`);
  await pag.evaluate(() => document.fonts.ready);
  const caja = await pag.evaluate(() => { const r = document.body.getBoundingClientRect(); return { x: 0, y: 0, width: Math.ceil(r.width), height: Math.ceil(r.height) }; });
  await pag.screenshot({ path: path.join(SALIDA, 'desprendible-ejemplo.png'), clip: caja });
  await nav.close();
  console.log('ok modulo1-hoja.png y desprendible-ejemplo.png');
})();
