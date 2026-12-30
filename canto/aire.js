// Aire para cantar: del soplo parejo a la frase entera. Se carga después de fuerza.js y antes de app.js.
// aire: 1 mide si llegaste al final y si el volumen se cayó; 2, solo si llegaste. resp: después de qué notas hay un tiempo para tomar aire.
(() => {
  Object.assign(FUENTES, {
    jin: { c: 'Jin y Ryu, 2026', u: 'https://pubmed.ncbi.nlm.nih.gov/42463357/', t: 'Revisión de estudios sobre la respiración al cantar', r: 'Los cantantes no tienen más capacidad de aire que el resto. Lo que parece contar más es cómo regulan la salida, no cuánto entra.', l: 'Es una revisión con una postura propia, sin un método sistemático. Leí el resumen.' },
    laaire: { c: 'Lã, Sundberg y Barreda, 2026', u: 'https://pubmed.ncbi.nlm.nih.gov/41667340/', t: 'Medición de 14 cantantes', r: 'Cuánto duraba una nota dependió sobre todo de cuánto aire dejaban pasar por segundo. La voz soplada deja pasar más.', l: 'Cantantes con experiencia. Leí el resumen.' },
    iwarsson: { c: 'Iwarsson, Thomasson y Sundberg, 1998', u: 'https://pubmed.ncbi.nlm.nih.gov/9988029/', t: 'Medición de 24 personas sin formación', r: 'Con los pulmones muy llenos había más presión y se escapaba más aire. A medida que se vaciaban, bajaban las dos cosas.', l: 'Muestra lo que pasa, no cómo entrenarlo. Leí el resumen.' },
    thomasson: { c: 'Thomasson y Sundberg, 1999', u: 'https://pubmed.ncbi.nlm.nih.gov/10622519/', t: 'Medición de 5 cantantes de ópera', r: 'Cada uno repetía casi igual su respiración en la misma frase, pero la forma cambiaba de una persona a otra.', l: 'Cinco profesionales de ópera. Leí el resumen.' },
    collyer: { c: 'Collyer, Kenny y Archer, 2011', u: 'https://pubmed.ncbi.nlm.nih.gov/20456913/', t: '14 maestros escucharon a 5 cantantes', r: 'Llevar el vientre hacia adentro o hacia afuera no dio una forma ganadora. En tres de las cinco, ir contra su costumbre sonó peor.', l: 'Cinco cantantes clásicas. Leí el resumen.' },
  });
  const N = [
    { id: 'ai1', aire: 2, n: 'De la «zzz» a la «a»', bpm: 72, reps: 5, syl: ['zz', 'a'], pat: [[0, 3], [0, 3]], zona: .3,
      para: 'Pasar el aire parejo del soplido a la voz.', como: ['Empezá con «zzz», como una abeja.', 'Abrí a «a» sin cortar y sin sumar fuerza.', 'Imaginá que el mismo hilo de aire sigue de largo.'], ojo: 'Si al abrir la «a» se te va todo, la boca se abrió y la garganta se aflojó de más. Hacela más chica.' },
    { id: 'ai2', aire: 1, n: 'La nota que no se cae', bpm: 72, reps: 5, syl: 'u', pat: [[0, 6]], zona: .3,
      para: 'Que el final suene igual que el principio.', como: ['Tomá aire cómodo, no hasta arriba de todo.', 'Empezá a volumen de charla.', 'Llegá al final con el mismo volumen.'], ojo: 'La trampa es empezar fuerte: ahí se va casi todo.' },
    { id: 'ai3', tipo: 'pasos', dibu: 'fuga', n: 'Soplada, apretada, clara', para: 'Reconocer por dónde se te escapa el aire.', fin: '<h1>Quedate con la clara</h1><p style="margin-top:12px">Es la que gasta poco sin apretar. Buscala al empezar cada frase.</p>',
      como: ['Vas a decir la misma «a» de tres maneras.', 'Poné la mano delante de la boca y sentí cuánto aire sale.', 'Siempre bajito.'], ojo: 'La apretada es solo para conocerla: una vez, corta y suave.',
      pasos: [[8, 'Soplada', 'Una «a» como si contaras un secreto. Sentí el aire en la mano.', 'fuga', 's'], [7, 'Respirá', 'Fijate qué rápido te vaciaste.', 'fuga', 's'], [6, 'Apretada', 'Una «a» corta, como al levantar algo pesado. Muy suave.', 'fuga', 'a'], [8, 'Soltá', 'Bostezá con la boca cerrada.', 'fuga', 'c'], [10, 'Clara', 'Decí «mmm, ajá» y quedate en la «a». Sale poco aire y no aprieta.', 'fuga', 'c'], [10, 'Otra vez, clara', 'La misma «a», cantada en una nota cómoda.', 'fuga', 'c'], [10, 'La última', 'Empezá soplada y andá aclarándola de a poco.', 'fuga', 'c']] },
    { id: 'ai4', corta: 1, n: 'Entrar sin soplar', bpm: 80, reps: 5, syl: 'a', pat: [0, 0, 0, 0], zona: .3,
      para: 'Que la voz arranque justo con el aire, sin un «h» adelante.', como: ['Cuatro «a» cortitas, como «ajá» sin la jota.', 'Entre una y otra la garganta queda abierta.', 'No tomes aire entre medio: alcanza y sobra.'], ojo: 'Si suena «ja, ja», se escapa aire. Si suena a golpecito duro, estás apretando.' },
    { id: 'ai5', aire: 1, n: 'Una frase, un aire', bpm: 80, reps: 5, syl: 'nu', pat: [0, 2, 4, 2, [0, 3]], zona: .35,
      para: 'Repartir el aire en una frase corta.', como: ['Pensá la frase entera antes de empezar.', 'Las notas se tocan, sin cortes.', 'La última dura igual de llena que la primera.'], ojo: 'Si te sobra aire al final, está perfecto: soltalo y volvé a tomar.' },
    { id: 'ai6', aire: 1, resp: [2], n: 'Respirar en el hueco', bpm: 76, reps: 5, syl: ['no', 'me', 'voy', 'no', 'me', 'voy'], pat: [0, 2, [4, 2], 4, 2, [0, 2]], zona: .35,
      para: 'Tomar aire en el lugar que deja la canción.', como: ['Cantá la primera parte.', 'En el hueco aflojá el vientre y la boca: el aire entra solo.', 'Seguí a tiempo, sin apuro.'], ojo: 'Si se oye el aire entrando, estás tironeando. Soltá en vez de aspirar.' },
    { id: 'ai7', aire: 2, resp: [0, 1, 2, 3], n: 'Sorbitos', bpm: 80, reps: 4, syl: 'lu', pat: [[0, 2], [2, 2], [4, 2], [2, 2], [0, 2]], zona: .35,
      para: 'Reponer solo lo que gastaste.', como: ['Dos tiempos de voz, uno de aire.', 'El sorbo es chiquito, como para seguir hablando.', 'Los hombros no se enteran.'], ojo: 'Si te vas llenando cada vez más, tomá menos. Si te mareás, pará y respirá normal.' },
    { id: 'ai8', aire: 1, n: 'Frase larga', bpm: 88, reps: 5, syl: 'nu', pat: [0, 2, 4, 5, 7, 5, 4, 2, [0, 3]], zona: .45,
      para: 'Estirar cuánto te dura un aire sin apretar.', como: ['Empezá más suave de lo que te sale.', 'Subí sin sumar volumen.', 'Bajá pensando en la última nota.'], ojo: 'Si no llegás, tocá «Más rápido». Cuando llegues cómodo, volvé a la velocidad normal.' },
    { id: 'ai9', aire: 1, n: 'Guardar para el final', bpm: 80, reps: 5, syl: ['que', 'da', 'pa', 'ra', 'vos'], pat: [4, 2, 0, 2, [0, 6]], zona: .4,
      para: 'Llegar con aire a la nota larga, que casi siempre está al final.', como: ['Las cuatro primeras, livianas, casi habladas.', '«Vos» se queda seis tiempos.', 'Terminala vos, antes de que se termine sola.'], ojo: 'Cortar la nota a propósito suena a decisión. Que se apague sola suena a falta de aire.' },
    { id: 'ai10', tipo: 'pasos', dibu: 'sorbo', n: 'Tu mapa de aire', para: 'Decidir dónde respirás en tu canción, antes de cantarla.', fin: '<h1>Ya tenés tu mapa</h1><p style="margin-top:12px">Respirá siempre en los mismos lugares. Podés anotarlo en el cuaderno de Componer.</p>',
      como: ['Tené a mano la letra de una estrofa.', 'Vas a buscar los lugares para respirar.', 'Primero hablada, después cantada.'], ojo: 'Respirá donde respirarías si lo contaras. Cortar una palabra al medio se nota.',
      pasos: [[20, 'Leela en voz alta', 'Como si se la contaras a alguien.', 'sorbo', 'ok'], [20, 'Marcá los puntos y comas', 'Ahí van los aires grandes.', 'sorbo', 'ok'], [20, 'Buscá la frase más larga', 'Si no llegás, elegí un sorbito en el medio, entre dos ideas.', 'sorbo', 'ok'], [25, 'Decila con esos aires', 'Soltá el vientre en cada marca.', 'sorbo', 'ok'], [30, 'Cantala bajito', 'Respirá solo en las marcas, aunque te sobre aire.', 'sorbo', 'ok'], [20, 'Corregí', 'Si en un lugar te faltó, sumá una marca antes, no después.', 'sorbo', 'ok']] },
    { id: 'ai11', aire: 2, n: 'Lleno y suave, mismo aire', bpm: 72, reps: 5, syl: ['a', 'a'], pat: [[0, 3], [0, 4]], zona: .35,
      para: 'Bajar el volumen sin que la voz se llene de aire.', como: ['Tres tiempos a volumen cómodo.', 'Cuatro tiempos suaves, sin cortar.', 'Que la parte suave siga siendo clara.'], ojo: 'Suave no es soplado. Si aparece aire, subí apenas el volumen.' },
    { id: 'ai12', aire: 1, n: 'Salto sin empujón', bpm: 84, reps: 5, syl: 'nu', pat: [0, 0, [7, 2], 5, 4, 2, [0, 3]], zona: .5,
      para: 'Subir de golpe sin gastar todo en la nota alta.', como: ['Pensá la nota alta antes de cantarla.', 'Llegá con el mismo volumen de las de abajo.', 'Guardá para la bajada.'], ojo: 'Si después del salto te desinflás, la nota alta se llevó demasiado.' },
    { id: 'ai13', aire: 1, n: 'Dos frases, un aire', bpm: 96, reps: 4, syl: 'nu', pat: [0, 2, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, [0, 3]], zona: .4,
      para: 'Unir dos ideas cuando la canción lo pide.', como: ['La primera mitad va liviana.', 'No apures la segunda.', 'Tiene que sobrarte un poquito.'], ojo: 'No hace falta exprimirte. Si el cuello se marca al final, es muy larga por hoy.' },
  ];
  for (const e of N) { e.cat = 'aire'; EX.push(e); BY[e.id] = e; }
  TEMAS.unshift(['Aire al cantar', 'ai5 ai3 ai1 ai2 ai4 ai6 ai7 ai8 ai9 ai10 ai11 ai12 ai13']);
  RAMAS.unshift({ id: 'aire', n: ['Aire', 'para cantar'], sub: 'Que el aire te alcance hasta el final.', cat: 'aire', fu: ['jin', 'laaire', 'iwarsson', 'thomasson', 'collyer', 'watson', 'salomoni'],
    pq: 'Los estudios apuntan a que importa más cómo sale el aire que cuánto entra. Por eso empezás soltando de a poco, después buscás un sonido que no pierda aire, y recién ahí vienen las frases largas y la canción. No encontré un estudio que pruebe este orden: viene de la costumbre de los maestros.',
    av: 'No hay una sola forma correcta de mover el vientre: quedate con la que te dé el sonido más parejo. Si te mareás, pará y respirá normal un minuto. Si te falta el aire también en la vida diaria, consultá a un médico.',
    niv: [
      { t: 'Que no se escape', si: 'Si apenas empezás a cantar sentís que te desinflás.', logro: 'Una frase corta con el mismo volumen de principio a fin.', test: 'ai2 ai5', sem: [
        s('Soltar de a poco', 'tanque', 'Que el aire salga como un hilo, no como un globo que se suelta.', 'r7 c2 r2', 'ai1 ai2'),
        s('Voz clara, no soplada', 'fuga', 'Que tu mano, delante de la boca, casi no sienta aire.', 'c2 r7 c1', 'ai3 ai4', 'ai1 ai2 ai4'),
        s('Una frase, un aire', 'tanque', 'Que la última nota suene igual de llena que la primera.', 'r2 c2 r3', 'ai5', 'ai2 ai4 ai5', 'k1'),
        s('En tu canción', 'tanque', 'Que llegues al final del primer verso sin apuro.', 'c2 r7 c1', '', 'ai5 ai2 ai4', 'mia')] },
      { t: 'Volver a llenar', si: 'Si una frase corta te alcanza y en la canción te vas quedando sin aire.', logro: 'Tomar aire rápido, sin ruido, y llegar a la nota larga.', test: 'ai6 ai8', sem: [
        s('El aire entra solo', 'sorbo', 'Que nadie oiga cuándo respirás.', 'r9 c2 r5', 'ai6 ai7'),
        s('Un poco más largo', 'tanque', 'Que a mitad de la frase sientas que todavía hay.', 'r2 c2 r9', 'ai8', 'ai6 ai7 ai8'),
        s('Guardar para el final', 'tanque', 'Que la nota larga la termines vos, no el aire.', 'r7 c2 c1', 'ai9', 'ai8 ai9 ai6', 'k3'),
        s('Tu mapa de aire', 'sorbo', 'Que respires siempre en los mismos lugares.', 'r9 c2 c1', 'ai10', 'ai9 ai6 ai8', 'mia')] },
      { t: 'Aire y emoción', si: 'Si llegás al final de las frases y querés cantar más suave, más alto o más largo.', logro: 'Cambiar de volumen y de altura sin vaciarte.', test: 'ai12 ai13', sem: [
        s('Lleno y suave', 'fuga', 'Que lo suave siga siendo claro.', 'c2 r7 c1', 'ai11 d1'),
        s('Subir sin gastar todo', 'tanque', 'Que después de la nota alta todavía quede frase.', 'c4 c2 r9', 'ai12', 'ai11 ai12 ai9'),
        s('Dos ideas, un aire', 'tanque', 'Que te sobre un poquito al terminar.', 'r2 c2 c1', 'ai13', 'ai12 ai13 ai6', 'k3'),
        s('Canción entera', 'sorbo', 'Que pienses en la historia y el aire se acomode.', 'r9 c2 c1', 'ai10', 'ai13 ai12 ai11', 'mia')] }] });

  // ---------- animaciones
  if (typeof Dibujos === 'undefined') return;
  const { pon, rec, lin, reg } = Dibujos, { sin, cos, min, max, abs, PI } = Math;
  const tanque = (niv, fin, tx, son) => ({ dur: 5, tx, son, eti: () => [[1, 47, 'Tu aire', { c: 'g' }], [32, 47, 'Tu voz', {}]], d(t) { const u = min(1, t / 4.4), n = niv(u), p = n < .15;
    lin(3, 6, 3, 38, 2.6); lin(20, 6, 20, 38, 2.6); lin(3, 38, 20, 38, 2.6); for (let y = 0; y < 30; y++) if (y < n * 30) rec(5, 36 - y, 14, 1, p ? -3.8 : 3.6);
    lin(30, 22, 86, 22, 1); for (let x = 30; x < 30 + 56 * min(u, fin); x++) { const q = (x - 30) / 56, a = 10 * (fin === 1 ? 1 : max(.08, 1.25 - q * 1.9)); for (let j = -a; j <= a; j++) if (abs(j) <= a * abs(cos(x * .9))) pon(x, 22 + j, fin < 1 && q > .4 ? -3.9 : 3.6); } if (fin < 1) lin(30 + 56 * fin, 10, 30 + 56 * fin, 34, 1.6, 3); } });
  reg('tanque', 'Repartir el aire', [['ok', 'De a poco', tanque(u => 1 - .82 * u, 1, 'Alcanza hasta el final', h => h.canta([[4, 4.3]], 'u', { reg: 'p' }))], ['mal', 'De golpe', tanque(u => max(.03, (1 - u) ** 3.2), .62, [[0, 'Sale casi todo al principio'], [.45, 'Se desinfla']], h => { h.canta([[4, 2.7, 3]], 'a', { reg: 'p', dina: 1 }); h.aire(0, 1.6, 0); })]],
    'Con los pulmones muy llenos el aire empuja más y se escapa más rápido. Por eso el principio es lo más difícil: ahí hay que soltarlo de a poco. Tomar más aire no lo arregla.');
  const fuga = (ap, k, tx, son) => ({ dur: 3.6, tx, son, eti: () => [[1, 47, 'Aire', { c: 'g' }], [44, 47, 'Cuerdas', { m: 1, c: k === 'a' ? 'r' : 'w' }], [72, 47, 'Lo que sale', { m: 1, c: 'g' }]], d(t) { const g = ap + (k === 'a' ? .5 : 2) * max(0, sin(t * 22)); // de costado: el aire pasa entre las cuerdas
    for (let x = 34; x < 54; x++) { const q = abs(x - 44) / 10, h = 15 * (1 - q ** 2.4); for (const m of [-1, 1]) for (let j = 0; j < h; j++) pon(x, 22 + m * (g + (1 - q ** 2) * 0 + q * q * 10 + j), j < 2 ? k === 'a' ? -4.4 : 3.9 : 2.2); }
    for (let i = 0; i < 16; i++) { const x = (t * 9 + i * 4.3) % 33, y = 12 + (i * 7.3) % 21; pon(x, y, 2.8); } const M = { s: 22, c: 7, a: 2 }[k]; for (let i = 0; i < M; i++) { const x = 54 + (t * 20 + i * 34 / M) % 33; pon(x, 22 + ((i * 5.7) % 9 - 4) * (x - 50) / 22, k === 's' ? -3.4 : 3); } } });
  reg('fuga', 'Por dónde se escapa', [['s', 'Soplada', fuga(3.4, 's', 'Se escapa mucho y dura poco', h => { h.canta([[4, 2]], 'a', { reg: 'c', vol: .12 }); h.aire(0, 2.2, 0); })], ['c', 'Clara', fuga(.6, 'c', 'Sale poco y suena', h => h.canta([[4, 3.2]], 'a', { reg: 'p' }))], ['a', 'Apretada', fuga(0, 'a', 'Casi no sale, pero cansa', h => h.canta([[4, 1.6]], 'a', { reg: 'p', brillo: 1, ras: 'r' }))]],
    'Si las cuerdas quedan separadas, el aire se va sin volverse voz. Si aprietan de más, dura pero cansa. La clara está en el medio. En cantantes, lo que más pesó en cuánto duraba una nota fue cuánto aire pasaba por segundo.');
  const sorbo = (ok, tx, son) => ({ dur: 5.6, tx, son, eti: () => [[1, 47, 'Tu aire', { c: 'g' }], [32, 47, 'Frase'], [62, 47, 'Frase']], d(t) { // dos frases con un hueco: el nivel baja, se repone y vuelve a bajar
    const n = t < 2 ? 1 - .7 * t / 2 : t < 2.7 ? .3 + (ok ? .55 : .7) * (t - 2) / .7 : max(.05, ok ? .85 - .6 * (t - 2.7) / 2 : 1 - 1.25 * ((t - 2.7) / 2) ** .6), en = t >= 2 && t < 2.7;
    lin(3, 6, 3, 38, 2.6); lin(20, 6, 20, 38, 2.6); lin(3, 38, 20, 38, 2.6); for (let y = 0; y < 30; y++) if (y < n * 30) rec(5, 36 - y, 14, 1, en ? -3.8 : 3.6);
    for (const [a, z, t0, d] of [[30, 54, 0, 2], [63, 87, 2.7, 2]]) for (let x = a; x < z; x++) { const on = (x - a) / (z - a) < (t - t0) / d, c = !ok && a > 60 && (x - a) / (z - a) > .6; rec(x, c ? 21 : 18, 1, c ? 3 : 9, on ? c ? -3.8 : 3.7 : 1.2); }
    for (let i = 0; i < 8; i++) { const v = en ? (t * (ok ? 3 : 7) + i / 8) % 1 : -1; if (v >= 0) pon(58.5 + (ok ? 1.2 : 4) * sin(i * 2.4 + v * 5) * (1 - v), 4 + v * 26, ok ? 2.8 : -4); } } });
  reg('sorbo', 'Respirar entre frases', [['ok', 'Aflojar', sorbo(1, 'El vientre se suelta y entra solo', h => { h.canta([[0, .6], [2, .6], [4, .7]], 'o', { reg: 'p' }); h.aire(2, .7, 1, .02); h.canta([[4, .6], [2, .6], [0, .7]], 'o', { reg: 'p', en: 2.7 }); })], ['mal', 'Tironear', sorbo(0, 'Entra con ruido y se va enseguida', h => { h.canta([[0, .6], [2, .6], [4, .7]], 'o', { reg: 'p' }); h.aire(2, .7, 1, .12); h.canta([[4, .6], [2, .5]], 'o', { reg: 'p', en: 2.7 }); })]],
    'Entre frases no hace falta llenarse del todo, solo reponer lo que usaste. Si aflojás el vientre y la garganta, el aire entra rápido y casi sin ruido.');
})();
