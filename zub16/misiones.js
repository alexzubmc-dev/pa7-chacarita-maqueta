// Un tema entero hecho en el FL de verdad, con la ventanita encima. Cada misión es una parte del trabajo.
// Paso: { t: consigna, k: atajo, d: detalle, fl: prueba con el puente, oye: [texto, proyecto], bat | rollo | arre: el dibujo para copiar }
const MISIONES = (() => {
  const B = { kick: M.kf, snare: M.s2, hat: M.h16 }, X2 = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + v])), B2 = X2(B);
  const ba = '0 E2 2, 6 E3 1, 7 E3 1, 10 G2 1, 12 A2 2, 16 A2 2, 22 A3 1, 23 A3 1, 26 C#3 1, 28 B2 2', te = M.ep, me = M.hook, es = '0 B5 5, 6 A5 1.5, 8 G5 6, 16 A5 5, 22 B5 1.5, 24 A5 2, 26 G5 1, 27 E5 4';
  const J = (can, o = {}) => ({ bpm: 106, sw: .16, can, ch: { ep: { vol: .7, pan: -.2 }, hat: { vol: .66 } }, ...o });
  const pasa = (s, re) => re.test(s.pn || ''), rutas = s => new Set(s.ch.map(c => c.fx).filter(x => x > 0)).size;
  // cuatro compases de intro, ocho de estrofa, ocho de estribillo, cuatro de puente y ocho de estribillo: cada bloque mide dos compases
  const P5 = [{ n: 'Batería', bars: 2, can: B2 }, { n: 'Bajo', bars: 2, can: { bajo: ba } }, { n: 'Teclas', bars: 2, can: { ep: te } }, { n: 'Melodía', bars: 2, can: { voz: me } }, { n: 'Estribillo', bars: 2, can: { voz: es, clap: M.s + M.s } }];
  const ARRE = [['Batería', [[4, 20], [24, 32]]], ['Bajo', [[4, 20], [24, 32]]], ['Teclas', [[0, 32]]], ['Melodía', [[4, 12]]], ['Estribillo', [[12, 20], [24, 32]]]];
  const lista = A => A.flatMap(([, L], k) => L.flatMap(([a, b]) => Array.from({ length: (b - a) / 2 }, (_, i) => `${k} ${k} ${a + i * 2}`))).join(', ');
  const cancion = (A = ARRE) => ({ bpm: 106, sw: .16, orden: ['kick', 'snare', 'hat', 'clap', 'bajo', 'ep', 'voz'], pats: P5, lista: lista(A), modo: 'song', ch: { ep: { vol: .7, pan: -.2 }, hat: { vol: .66 } } });
  const m = (id, n, sub, niv, pasos) => ({ id, n, sub, niv, pasos });
  return [
    m('sala', 'Preparar la sala', 'Proyecto, tempo y nombre', '1.2', [
      { t: 'Escuchá adónde vamos. Es una base funk en Mi menor; en cada misión la vas cambiando hasta que sea tuya.', oye: ['Oír la base', J({ ...B2, bajo: ba, ep: te })] },
      { t: 'Abrí FL y guardá el proyecto como «Mi tema».', k: 'Ctrl+S', d: 'Antes de usar un atajo, hacé un clic en FL. Si no, la tecla le llega a esta ventanita.' },
      { t: 'Poné el tempo en 106.', d: 'Son los números grandes de la barra de arriba. Clic derecho te muestra opciones.', fl: s => Math.round(s.bpm) === 106 },
      { t: 'Mostrá el Channel rack.', k: 'F6', fl: s => s.win[1] === 1 },
      { t: 'Ponele nombre al patrón: Batería.', k: 'F2', d: 'Si tocás F2 más de una vez, también le cambia el color.', fl: s => pasa(s, /bater/i) }]),
    m('bateria', 'La batería', 'Kick, caja y hat con vida', '2.8', [
      { t: 'Kick en los pasos 1, 4, 7, 11 y 14.', bat: [['Kick', M.kf]], oye: ['Oír el kick', J({ kick: M.kf })], fl: s => F$.solo(s, KI, [0, 3, 6, 10, 13]) },
      { t: 'Caja en 5 y 13.', d: 'Si tu proyecto no tiene Snare, usá el Clap.', bat: [['Kick', M.kf], ['Snare', M.s]], oye: ['Oír los dos', J({ kick: M.kf, snare: M.s })], fl: s => F$.solo(s, SN, [4, 12]) || F$.solo(s, CL, [4, 12]) },
      { t: 'Llená los 16 pasos del hat.', bat: [['Kick', M.kf], ['Snare', M.s], ['Hat', 'x'.repeat(16)]], oye: ['Oír los tres', J({ kick: M.kf, snare: M.s, hat: 'x'.repeat(16) })], fl: s => F$.pasos(s, HA, Array.from({ length: 16 }, (_, i) => i)) },
      { t: 'Dale vida al hat: un golpe fuerte y uno suave, todo el compás.', k: 'Ctrl+K', d: 'Elegí el canal del hat y abrí el Graph editor. La altura de cada barra es la fuerza.', bat: [['Hat', M.h16]], oye: ['Oír la diferencia', J({ kick: M.kf, snare: M.s, hat: M.h16 })] },
      { t: 'Subí un poco el Swing, arriba del Channel rack.', d: 'Poco. Si se nota mucho, ya es demasiado.', oye: ['Oír con swing', J(B)] },
      { t: 'Ahora hacela tuya: mové un golpe del kick, uno solo. Quedate con la versión que más te haga mover la cabeza.', d: 'Guardá con Ctrl+N: queda una versión nueva y la anterior no se pierde.' }]),
    m('bajo', 'El bajo', 'Pegado al kick, con aire', '5.1', [
      { t: 'Creá un patrón nuevo y ponele Bajo.', k: 'F4', fl: s => pasa(s, /bajo|bass/i) },
      { t: 'Sumá un bajo. BooBass es el más simple; en FLEX hay varios más.', k: 'F8', d: 'F8 abre el Plugin picker. También podés usar el + de abajo del Channel rack.', fl: s => s.ch.some(c => /bass|bajo|flex/i.test(c.n)) },
      { t: 'Abrí el Piano roll de ese canal y copiá el primer compás.', k: 'F7', rollo: ba, id: 'bajo', bars: 1, oye: ['Oír el bajo solo', J({ bajo: ba.split(',').slice(0, 5).join(',') })] },
      { t: 'Ahora el segundo. La mano hace lo mismo, pero sale desde La.', rollo: ba, id: 'bajo', bars: 2, oye: ['Oír bajo y batería', J({ ...B2, bajo: ba })], d: 'No puedo leer tu Piano roll: escuchá los dos y compará de oído.' },
      { t: 'Escuchá los silencios. Si las notas se pegan, acortalas.', k: 'Alt+L', d: 'Alt+L abre Articulate, que cambia el largo de todas juntas.' },
      { t: 'Hacelo tuyo: cambiá la última nota del segundo compás. Es la que empuja de vuelta al principio.', d: 'Probá Re, Re# o Sol y quedate con la que te haga volver.' }]),
    m('teclas', 'Las teclas', 'Dos acordes y mucho ritmo', '4.6', [
      { t: 'Patrón nuevo: Teclas.', k: 'F4', fl: s => pasa(s, /tecla|acorde|chord|keys|piano/i) },
      { t: 'Sumá FL Keys con un sonido de piano eléctrico, o un preset de FLEX.', k: 'F8', fl: s => s.ch.some(c => /keys|piano|rhodes|flex|tecla/i.test(c.n)) },
      { t: 'Escribí el primer acorde: Sol, Si y Re. Con el bajo en Mi, suena Em7.', rollo: te, id: 'ep', bars: 1, oye: ['Oír las teclas', J({ ep: te })] },
      { t: 'En el segundo compás, Re baja a Do#. Una sola nota y cambia todo.', rollo: te, id: 'ep', bars: 2, oye: ['Oír todo junto', J({ ...B2, bajo: ba, ep: te })] },
      { t: 'Hacelo tuyo: sacá un acorde o corré uno un paso. Que las teclas hablen donde el bajo calla.' }]),
    m('lista', 'Armar la Playlist', 'De patrones sueltos a un tema', '1.4', [
      { t: 'Abrí la Playlist.', k: 'F5', fl: s => s.win[2] === 1 },
      { t: 'Pintá la Batería en la primera pista, del compás 1 al 8.', k: 'B', d: 'B es el pincel. El patrón se elige en el panel de la izquierda de la Playlist.', arre: [['Batería', [[0, 8]]]] },
      { t: 'Bajo en la segunda pista y Teclas en la tercera.', arre: [['Batería', [[0, 8]]], ['Bajo', [[0, 8]]], ['Teclas', [[0, 8]]]], oye: ['Oír cómo queda', J({ ...B2, bajo: ba, ep: te })] },
      { t: 'Pasá a modo Song.', k: 'L', fl: s => s.modo === 1 },
      { t: 'Dale play y escuchalo entero dos veces, sin tocar nada.', k: 'Espacio', fl: s => s.modo === 1 && s.toca === 1 }]),
    m('melodia', 'La melodía', 'Primero la cantás, después la escribís', '7.1', [
      { t: 'Con la base sonando, tarareá cualquier cosa. Grabate con el teléfono: lo primero que sale suele servir.', oye: ['Oír la base', J({ ...B2, bajo: ba, ep: te })] },
      { t: 'Patrón nuevo: Melodía.', k: 'F4', fl: s => pasa(s, /melod|voz|vocal|verse|estrofa/i) },
      { t: 'Pintá el bloque Melodía en la cuarta pista de la Playlist, debajo de las Teclas. En el Piano roll vas a ver los acordes en gris.', k: 'Alt+V', d: 'Alt+V prende y apaga esas notas grises. Las de otro patrón se ven solo si los bloques se cruzan en la Playlist.' },
      { t: 'Escribí tu tarareo con un sonido simple. Si no te salió ninguno, partí de este.', rollo: me, id: 'voz', bars: 2, oye: ['Oír la guía', J({ ...B2, bajo: ba, ep: te, voz: me })], d: 'Está en la pentatónica de Mi menor: Mi, Sol, La, Si y Re.' },
      { t: 'Si partiste del mío, cambiale tres notas o más. Tiene que sonar a vos.' },
      { t: 'Cantala encima. Si la más alta te aprieta, bajá la melodía una octava.', k: 'Ctrl+↓', d: 'Elegí todo con Ctrl+A antes de bajarla.' }]),
    m('estri', 'El estribillo', 'Más alto, más largo, más abierto', '7.6', [
      { t: 'Cloná el patrón Melodía y llamalo Estribillo.', k: 'Ctrl+Shift+C', d: 'Clonar copia las notas en un patrón aparte. F2 le cambia el nombre.', fl: s => pasa(s, /estri|chorus|coro/i) },
      { t: 'Borrá las notas y escribí menos, pero más largas y más arriba.', rollo: es, id: 'voz', bars: 2, oye: ['Oír un estribillo', J({ ...B2, clap: M.s + M.s, bajo: ba, ep: te, voz: es })] },
      { t: 'Hacelo tuyo: buscá una frase corta que entre en esas notas y repetila.', d: 'La sílaba fuerte va en la nota más larga o en la más alta.' },
      { t: 'Sumá un clap junto con la caja, solo en el estribillo.', bat: [['Clap', M.s]], d: 'Va en este mismo patrón, así aparece solo cuando aparece el estribillo.', fl: s => F$.pasos(s, CL, [4, 12]) }]),
    m('arreglo', 'El arreglo', 'Quién toca, quién calla', '8.2', [
      { t: 'Este es el plano: intro, estrofa, estribillo, puente y estribillo. Escuchalo entero mirando los bloques.', arre: ARRE, partes: 1, oye: ['Oír la canción', cancion()] },
      { t: 'Poné una marca donde empieza cada parte: compases 1, 5, 13, 21 y 25.', k: 'Alt+T', d: 'La marca cae donde está el cabezal. Clic derecho sobre ella para cambiarle el nombre.', arre: ARRE, partes: 1 },
      { t: 'Intro: cuatro compases de teclas solas.', arre: [ARRE[2]].map(([n]) => [n, [[0, 4]]]), partes: 1 },
      { t: 'Completá estrofa y estribillo. El estribillo cambia la melodía por la otra.', arre: ARRE.map(([n, L]) => [n, L.filter(x => x[0] < 20).map(([a, b]) => [a, Math.min(b, 20)])]), partes: 1 },
      { t: 'El puente: callá la batería y el bajo cuatro compases. El último estribillo va a parecer enorme.', arre: ARRE, partes: 1 },
      { t: 'Hacelo tuyo: silenciá un bloque que no haga falta.', k: 'T', d: 'T silencia sin borrar. Si nadie lo extraña, sobraba.' }]),
    m('mezcla', 'La mezcla', 'Cada uno en su lugar', '9.1', [
      { t: 'Mandá cada canal a su propia pista del Mixer.', k: 'Ctrl+L', d: 'Elegí todos los canales en el rack y tocá Ctrl+L con el rack al frente: cada uno va a una pista libre.', fl: s => rutas(s) >= 4 },
      { t: 'Bajá todos los faders menos el Master y subilos de a uno, empezando por el kick.', k: 'F9', fl: s => s.mx.length > 0 && Math.abs(s.mx[0].v - .8) < .03 && s.mx.slice(1).filter(x => Math.abs(x.v - .8) > .04).length >= 3 },
      { t: 'Teclas un poco a un lado y hat un poco al otro. Kick, bajo y voz, al centro.', fl: s => s.mx.some(x => x.p > .05) && s.mx.some(x => x.p < -.05) || s.ch.some(c => c.p > .05) && s.ch.some(c => c.p < -.05) },
      { t: 'Fruity Parametric EQ 2 en las Teclas: cortá los graves que no hacen falta.', d: 'La primera banda, de tipo High pass, es tu Low cut. Subila hasta que las teclas adelgacen y volvé un poquito.', oye: ['Oír la base', J({ ...B2, bajo: ba, ep: te, voz: me })] },
      { t: 'Escuchalo bajito. ¿Se entienden la melodía y la caja? Entonces vas bien.' }]),
    m('voz', 'Tu voz', 'Tres tomas y elegís una', '10.3', [
      { t: 'Poné auriculares y enchufá el micrófono. Con parlantes, el micrófono también graba la base.' },
      { t: 'Elegí tu controlador ASIO.', k: 'F10', d: 'Está en la pestaña Audio.' },
      { t: 'Tocá el ícono del micrófono en la barra y elegí «into playlist as an audio clip».', d: 'Se llama One click recording. Elegí tu entrada de la lista mono.' },
      { t: 'Cantá la estrofa y el estribillo, tres veces. FL cuenta 4, 3, 2, 1 y graba.', d: 'Antes, cinco minutos de calentamiento en ZubS.' },
      { t: 'Quedate con la toma que tenga más intención, no con la más afinada.' },
      { t: 'Ahora que está tu voz, silenciá la melodía guía.', k: 'T', d: 'En la Playlist, con la herramienta Mute, sobre los bloques de la melodía.' }]),
    m('salir', 'Terminarlo', 'Exportar y mostrarlo', '10.4', [
      { t: 'Escuchalo de punta a punta y anotá hasta tres cosas para cambiar. Tres, no veinte.' },
      { t: 'Cambiá esas tres y guardá una versión nueva.', k: 'Ctrl+N' },
      { t: 'Exportá en MP3.', k: 'Ctrl+Shift+R', d: 'Fijate que Mode diga Full song.' },
      { t: 'Escuchalo en el teléfono y mostráselo a una persona. Terminaste un tema tuyo.', d: 'El próximo sale en la mitad del tiempo.' }]),
  ];
})();
