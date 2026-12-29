// Belting y voz rasposa: dos programas para más adelante. Se carga después de dibujos.js y antes de app.js.
// ras: una letra por nota. '.' limpia, 'r' rasposa, 'f' crujido. Las que no son limpias no llevan puntaje.
(() => {
  const FU = {
    kervin: { c: 'Kervin y otros, 2026', u: 'https://pubmed.ncbi.nlm.nih.gov/42648988/', t: 'Revisión de 112 publicaciones', r: 'El belting suena brillante y fuerte, con la boca abierta tipo megáfono, la laringe alta y bastante presión de aire. Cambia mucho de una persona a otra: es una familia de sonidos.', l: 'Casi la mitad de lo publicado es opinión de maestros. No dice cómo aprenderlo. Leí el resumen.' },
    ikavalko: { c: 'Ikävalko y Laukkanen, 2025', u: 'https://pubmed.ncbi.nlm.nih.gov/41046181/', t: 'Comparación: 10 cantantes con práctica en belting y 10 personas sin entrenar gritando', r: 'Los que tenían práctica lograron un volumen parecido al del grito, gastando menos potencia de aire.', l: 'Pocas personas. En los varones, otros indicadores de esfuerzo no salieron mejores que en el grito. Leí el resumen.' },
    sundberg: { c: 'Sundberg y Thalén, 2015', u: 'https://pubmed.ncbi.nlm.nih.gov/25819162/', t: 'Medición de 6 cantantes profesionales', r: 'El belting usó más presión, más volumen y un cierre más firme que cantar neutro. No tuvo una forma propia de respirar.', l: 'Seis mujeres con años de oficio. Leí el resumen.' },
    herbst: { c: 'Herbst, Story y Meyer, 2025', u: 'https://pubmed.ncbi.nlm.nih.gov/37080890/', t: 'Simulación por computadora', r: 'Con una vocal sin modificar, el color típico del belting aparece solo en un tramo de unas cinco notas. Las vocales abiertas, como la «a», llegan a una octava. Más allá hay que cambiar la vocal.', l: 'Es un modelo, con vocales del inglés. Leí el resumen.' },
    aaenvid: { c: 'Aaen, McGlashan y Sadolin, 2020', u: 'https://pubmed.ncbi.nlm.nih.gov/30448317/', t: 'Video de la laringe de 20 cantantes', r: 'Cada efecto rasposo hace vibrar una estructura distinta por encima de las cuerdas. No se vio ninguna lesión en quienes los hacían.', l: 'Cantantes que ya dominaban los efectos, estudiados por el equipo que los enseña. Leí el resumen.' },
    aaen: { c: 'Aaen y otros, 2024', u: 'https://pubmed.ncbi.nlm.nih.gov/34972633/', t: 'Medición de 32 cantantes y maestros', r: 'Pudieron sumar y sacar el sonido rasposo sin perder la nota de base, y decían tener la voz sana.', l: 'Todos profesionales. No sigue a gente que recién aprende. Leí el resumen.' },
    caffier: { c: 'Caffier y otros, 2018', u: 'https://pubmed.ncbi.nlm.nih.gov/28711454/', t: 'Estudio de 10 cantantes profesionales', r: 'Usaban crujido, distorsión, belting y otros efectos desde hacía años y tenían la voz sana.', l: 'Los autores no descartan daño: depende de la persona, del tiempo de uso y de cuánto se fuerza. Leí el resumen.' },
    halpern: { c: 'Halpern y otros, 2009', u: 'https://pubmed.ncbi.nlm.nih.gov/19565404/', t: 'Seguimiento de 10 docentes durante 14 días', r: 'Probar si podés hacer voz suave puede servir para notar cambios en la voz.', l: 'Muy pocas personas, y no coincidieron bien con los especialistas. Es un aviso, no un diagnóstico. Leí el resumen.' },
  };
  Object.assign(FUENTES, FU); Object.assign(CATS, { belt: 'Belting', rasp: 'Voz rasposa' });
  const SUAVE = (id, n, para, fin) => ({ id, cat: 'ctrl', tipo: 'pasos', dibu: 'vuelve', n, para, fin, como: ['Elegí una nota aguda y cómoda.', 'Cantala lo más bajito que puedas.', 'Escuchá si sale limpia.'],
    ojo: 'Si no sale, sale con aire o se corta, dejá el trabajo fuerte para otro día. Es un aviso, no un diagnóstico.',
    pasos: [[7, 'Tomá aire', 'Tranquilo. Soltá la mandíbula.', 'vuelve', 'ok'], [12, 'Agudo y bajito', 'Cantá «uu» en una nota alta y cómoda, como para no despertar a nadie.', 'vuelve', 'ok'], [12, 'Otra vez, más arriba', 'Probá con el principio del «Cumpleaños feliz», muy suave.', 'vuelve', 'ok'], [9, '¿Salió limpia?', 'Si salió con aire o no salió, por hoy alcanza.', 'vuelve', 'mal']] });
  const N = [
    SUAVE('su1', 'Prueba de voz suave', 'Saber cómo está tu voz antes de pedirle fuerza.', '<h1>¿Salió limpia?</h1><p style="margin-top:12px">Si salió, seguí. Si salió con aire, se cortó o te molestó, cerrá acá y volvé mañana. Lo que ya hiciste queda guardado.</p>'),
    SUAVE('su2', '¿Volvió limpia?', 'Comparar tu voz con la del principio.', '<h1>¿Salió como al principio?</h1><p style="margin-top:12px">Si salió igual, la dosis estuvo bien. Si salió peor, descansá mañana y la próxima hacé la mitad.</p>'),
    // ---------- belting
    { id: 'be1', cat: 'belt', brillo: 1, reg: 'p', n: 'Llamar a alguien', bpm: 80, reps: 5, tol: .8, syl: ['e', 'a'], pat: [[5, 1], [0, 2]], zona: .35,
      para: 'Encontrar la voz con la que llamás a un amigo en la vereda de enfrente.', como: ['Decí «¡eh, vos!» como si lo vieras pasar. Ese es el sonido.', 'Ahora en tono: «e, a», corto y claro.', 'Boca abierta, hombros quietos.'], ojo: 'Fuerte no es gritado. Si raspa o pica, bajá el volumen a la mitad.' },
    { id: 'be2', cat: 'belt', brillo: 1, reg: 'p', n: 'Hablado y en tono', bpm: 88, reps: 5, syl: ['no', 'ya', 'no', 'voy'], pat: [0, 0, 2, [4, 2]], zona: .45,
      para: 'Cantar con el mismo sonido con el que hablás firme.', como: ['Primero decilo: «no, ya no voy».', 'Después cantalo sin cambiar la actitud.', 'Que suene a frase, no a ejercicio.'], ojo: 'Si al cantar se vuelve finito, volvé a decirlo hablado y copiá eso.' },
    { id: 'be3', cat: 'belt', brillo: 1, reg: 'p', corta: 1, n: 'Ñe corto y filoso', bpm: 100, reps: 5, syl: 'ñe', pat: [0, 4, 7, 4, [0, 2]], zona: .35,
      para: 'Sumar filo, que se oye mucho sin pedir tanto volumen.', como: ['«Ñe» finito, de dibujito animado.', 'Notas cortas, con un silencio en el medio.', 'El filo está adelante, cerca de la nariz.'], ojo: 'Volumen medio. El filo hace el trabajo.' },
    { id: 'be4', cat: 'belt', fuerte: 1, brillo: 1, reg: 'p', n: 'Quinta con «ya»', bpm: 92, reps: 5, syl: 'ya', pat: [0, 4, [7, 2], 4, [0, 2]], zona: .5,
      para: 'Llevar la voz de llamar cinco notas más arriba.', como: ['Arrancá con volumen de charla.', 'En la nota alta abrí la boca, no empujes más.', 'Bajá con el mismo color.'], ojo: 'Si el cuello se marca o la barbilla sube, es demasiado alto: tocá «Más grave».' },
    { id: 'be5', cat: 'belt', fuerte: 1, brillo: 1, reg: 'p', n: 'La boca crece', bpm: 76, reps: 5, syl: ['e', 'a'], pat: [[0, 2], [0, 3]], zona: .65,
      para: 'Abrir la vocal en la misma nota y oír cómo gana volumen.', como: ['Empezá en «e».', 'Pasá a «a» abriendo la mandíbula.', 'Sentí que suena más con el mismo aire.'], ojo: 'El volumen lo pone la boca. Si te falta aire al final, estás empujando.' },
    { id: 'be6', cat: 'belt', fuerte: 1, brillo: 1, reg: 'cpc', n: 'Liviano, lleno, liviano', bpm: 76, reps: 5, syl: ['u', 'a', 'u'], pat: [[0, 2], [0, 2], [0, 2]], zona: .6,
      para: 'Poner y sacar peso en la misma nota, cuando vos querés.', como: ['«U» suave, de cabeza.', '«A» llena, de llamar.', 'Volvé a la «u» suave.'], ojo: 'La última «u» es la que importa. Si no vuelve limpia, usaste demasiada fuerza en la «a».' },
    { id: 'be7', cat: 'belt', fuerte: 1, brillo: 1, reg: 'p', n: 'Frase de estribillo', bpm: 84, reps: 4, syl: ['que', 'no', 'se', 'a', 'ca', 'be', 'ya'], pat: [2, 4, 4, 5, [7, 2], 4, [2, 2]], zona: .5,
      para: 'Usarlo como aparece en las canciones: un momento fuerte dentro de una frase.', como: ['Empezá contando algo.', 'La fuerza va solo en «ca».', 'Terminá otra vez en charla.'], ojo: 'Si toda la frase es fuerte, el momento fuerte deja de notarse.' },
    { id: 'be8', cat: 'belt', fuerte: 1, brillo: 1, reg: 'p', n: 'Nota larga y abierta', bpm: 80, reps: 4, syl: ['no', 'no', 'a'], pat: [0, 4, [7, 4]], zona: .6,
      para: 'Sostener la nota fuerte sin que se cierre.', como: ['Llegá con dos notas cortas.', 'Quedate en la «a» cuatro tiempos.', 'Mismo volumen de principio a fin.'], ojo: 'Cuatro veces y listo. La nota larga cansa más que cualquier otra cosa.' },
    { id: 'be9', cat: 'belt', fuerte: 1, brillo: 1, reg: 'ppcc', n: 'Entrar fuerte, salir suave', bpm: 76, reps: 4, syl: ['a', 'a', 'u', 'u'], pat: [4, [7, 2], [7, 2], [4, 2]], zona: .5,
      para: 'Salir de la nota fuerte sin que se quiebre.', como: ['Dos notas llenas.', 'En la misma altura, pasá a una «u» liviana.', 'Bajá en suave.'], ojo: 'Si se quiebra al pasar, entrá con menos peso.' },
    { id: 'be10', cat: 'belt', fuerte: 1, brillo: 1, reg: 'p', vib: 1, n: 'Fuerte con vibrato al final', bpm: 76, reps: 4, tol: .9, syl: ['no', 'a'], pat: [2, [7, 5]], zona: .5,
      para: 'Soltar la nota fuerte con una onda.', como: ['Dos tiempos rectos.', 'Después soltá y dejá que la onda aparezca.', 'Que el volumen baje solo al final.'], ojo: 'Si la onda no aparece, no la fabriques: quedate recto.' },
    // ---------- voz rasposa
    { id: 'ra1', cat: 'rasp', tipo: 'pasos', dibu: 'rasgado', n: 'Crujido de puerta vieja', para: 'El rasgado más chiquito que hay: grave, lento y casi sin aire.', fin: '<h1>Listo</h1><p style="margin-top:12px">Tragá, tomá un sorbo de agua y seguí con voz limpia.</p>',
      como: ['Decí «aaa» en tu nota más grave.', 'Dejá salir cada vez menos aire hasta que haga «trrr», como una puerta.', 'Siempre bajito.'], ojo: 'Si para lograrlo tenés que apretar, no es por ahí. Soltá todo y probá con menos aire.',
      pasos: [[8, 'Suspirá', 'Un «ah» largo y flojo, hacia abajo.', 'rasgado', 'l'], [10, 'Dejalo caer', 'Bajá hasta que la voz empiece a crujir.', 'rasgado', 'c'], [8, 'Descansá', 'Respirá. Sin carraspear.', 'rasgado', 'l'], [10, 'Otra vez', 'Un crujido parejo, bajito, tres segundos.', 'rasgado', 'c'], [8, 'Descansá', 'Soltá la mandíbula.', 'rasgado', 'l'], [10, 'La última', 'Cuanto menos aire, mejor sale.', 'rasgado', 'c']] },
    { id: 'ra2', cat: 'rasp', ras: 'f.', n: 'Del crujido a la nota', bpm: 80, reps: 4, syl: 'a', pat: [[0, 2], [0, 3]], zona: .2,
      para: 'Entrar crujiendo y abrir a una nota limpia. Se usa mucho en el pop.', como: ['Empezá con el crujido, bajito.', 'Sumá un poco de aire y dejá que aparezca la nota.', 'Terminá limpio.'], ojo: 'El crujido no tiene altura: no busques afinarlo. El puntaje cuenta solo la parte limpia.' },
    { id: 'ra3', cat: 'rasp', fuerte: 1, tipo: 'pasos', dibu: 'rasgado', n: 'Gruñido chiquito', para: 'Buscar el rasgado que vibra arriba de las cuerdas, con voz de juguete.', fin: '<h1>Listo</h1><p style="margin-top:12px">Hacé una sirena suave con «uu». Tiene que salir limpia.</p>',
      como: ['Imitá a un perrito que gruñe jugando, con la boca cerrada.', 'Volumen de conversación, tres segundos como mucho.', 'Entre uno y otro, una «mm» limpia.'], ojo: 'Tiene que sentirse como un cosquilleo. Si pica, arde o da tos, terminá.',
      pasos: [[7, 'Una «mm» limpia', 'Cómoda, en tu voz de hablar.', 'rasgado', 'l'], [8, 'Gruñí jugando', 'Un «grr» corto y bajito.', 'rasgado', 'r'], [7, 'Limpia', '«Mm» suave, como al principio.', 'rasgado', 'l'], [8, 'Con vocal', 'El mismo gruñido, abriendo a «o».', 'rasgado', 'r'], [7, 'Limpia', '«Oo» suave y sin gruñido.', 'rasgado', 'l'], [8, 'El último', 'Más chiquito que los anteriores.', 'rasgado', 'r'], [8, 'Limpia y afuera', 'Si volvió igual que al principio, vas bien.', 'vuelve', 'ok']] },
    { id: 'ra4', cat: 'rasp', fuerte: 1, ras: '.r.', n: 'Limpia, rasposa, limpia', bpm: 80, reps: 4, syl: 'o', pat: [[0, 2], [0, 1], [0, 2]], zona: .35,
      para: 'Prender y apagar el rasgado sin mover la nota.', como: ['Cantá «o» limpia, a volumen de charla.', 'Sumá el gruñido un tiempo.', 'Sacalo y volvé a la misma nota.'], ojo: 'Si la tercera no vuelve limpia, el rasgado fue muy fuerte. El puntaje cuenta solo las limpias.' },
    { id: 'ra5', cat: 'rasp', fuerte: 1, ras: 'r..', n: 'Rasgado al entrar', bpm: 88, reps: 4, syl: ['e', 'e', 'e'], pat: [4, 2, [0, 3]], zona: .35,
      para: 'Una entrada rasposa y corta que enseguida se limpia.', como: ['La primera nota raspa.', 'Las otras dos salen limpias.', 'Pensalo como un condimento.'], ojo: 'No ataques con golpe de garganta: entrá con un poco de aire.' },
    { id: 'ra6', cat: 'rasp', fuerte: 1, ras: '...r.', n: 'Una sola palabra', bpm: 92, reps: 4, syl: ['no', 'me', 'di', 'gas', 'que'], pat: [0, 2, 4, [5, 2], [4, 2]], zona: .4,
      para: 'Elegir una palabra de la frase y raspar solo esa.', como: ['Cantá la frase limpia en tu cabeza.', 'Raspá «gas» y nada más.', '«Que» vuelve limpia.'], ojo: 'Raspá la palabra que más te importa. Con una alcanza.' },
    { id: 'ra7', cat: 'rasp', fuerte: 1, ras: '...r', n: 'Final que se rompe', bpm: 80, reps: 4, syl: ['ya', 'no', 'es', 'toy'], pat: [4, 2, [0, 2], [0, 1]], zona: .35,
      para: 'Dejar que el final de la frase se deshaga.', como: ['Frase limpia hasta «es».', 'En «toy», soltá el aire y dejá que raspe.', 'Corto: un tiempo.'], ojo: 'Bajá el volumen mientras raspa. Así suena más y cansa menos.' },
    { id: 'ra8', cat: 'rasp', fuerte: 1, ras: '..r..', n: 'Subir limpio, raspar arriba', bpm: 84, reps: 4, syl: ['o', 'o', 'a', 'a', 'o'], pat: [0, 4, [7, 1], [7, 2], [0, 2]], zona: .35,
      para: 'Llevar el rasgado a una nota más alta, muy corto.', como: ['Subí limpio.', 'Un tiempo rasposo.', 'Quedate en la misma nota, ya limpia.'], ojo: 'Si arriba necesitás más fuerza para que raspe, bajá la nota.' },
    { id: 'ra9', cat: 'rasp', fuerte: 1, ras: '.r.r', n: 'Poco y un poco más', bpm: 80, reps: 4, syl: 'a', pat: [[0, 1], [0, 1], [2, 1], [2, 2]], zona: .35,
      para: 'Regular cuánto rasgado ponés.', como: ['Nota limpia y después un rasgado apenas audible.', 'Un tono más arriba, limpia y un rasgado más claro.', 'La diferencia está en el color, no en el volumen.'], ojo: 'Si solo te sale mucho o nada, quedate en el apenas. Es lo más difícil y lo que más se usa.' },
  ];
  for (const e of N) { EX.push(e); BY[e.id] = e; }
  TEMAS.push(['Belting', 'be4 be1 be2 be3 be5 be6 be7 be8 be9 be10 su1'], ['Voz rasposa', 'ra4 ra1 ra2 ra3 ra5 ra6 ra7 ra8 ra9 su2']);

  RAMAS.push(
    { id: 'belting', tarde: 1, n: ['Voz fuerte', 'belting'], sub: 'Cantar alto y potente sin gritar.', cat: 'belt', fu: ['kervin', 'ikavalko', 'sundberg', 'herbst', 'halpern'], antes: [['mixta', 1], ['agudas', 1]],
      pq: 'Primero la voz de llamar en zona cómoda, después la boca abierta y recién al final las notas altas y largas. Los estudios describen cómo suena y qué hace el cuerpo, pero no encontré ninguno que compare formas de aprenderlo. El orden viene de la costumbre de los maestros.',
      av: 'El trabajo fuerte va día por medio. En los otros días hacés voz suave. Si duele, arde o quedás con ronquera, pará; si la ronquera dura más de dos semanas, consultá a un especialista en voz.',
      niv: [
        { t: 'Llamar sin gritar', si: 'Si ya cruzás de pecho a cabeza sin quiebre y querés más fuerza.', logro: 'Un sonido firme y brillante en tu zona cómoda, que no te canse.', test: 'be1 be2', base: 'p3 n2 p5', sem: [
          s('La voz de llamar', 'megafono', 'Que suene a llamar a un amigo en la vereda de enfrente.', 'c12 c4 c2', 'be1 be2 p3'),
          s('Decirlo en tono', 'empuje', 'Que no se note dónde terminás de hablar y empezás a cantar.', 'c2 c12 c4', 'be3', 'be1 be2 be3'),
          s('Un poco más arriba', 'megafono', 'Que la nota alta suene más abierta, no más empujada.', 'c12 c2 c4', 'be4', 'be2 be3 be4', 'k1'),
          s('Una frase de tu canción', 'empuje', 'Que quien te oiga entienda la letra y no piense en el esfuerzo.', 'c4 c12 c2', '', 'be4 be1 be2', 'mia')] },
        { t: 'Subir abriendo', si: 'Si la llamada te sale firme y al otro día tu voz amanece bien.', logro: 'Pasar por la zona del cambio con sonido lleno y volver a suave.', test: 'be4 be5', base: 'n3 p8 p5', sem: [
          s('La boca crece con la nota', 'megafono', 'Que la nota alta ocupe más lugar en la pieza.', 'c12 c4 c2', 'be5 be4'),
          s('Peso a elección', 'registros', 'Que puedas elegir cuánto pesa cada nota.', 'c4 c2 c12', 'be6', 'be4 be5 be6'),
          s('Dentro de una frase', 'empuje', 'Que haya un solo momento fuerte y se note.', 'c2 c12 c4', 'be7', 'be6 be7 be5', 'k3'),
          s('Tu estribillo', 'megafono', 'Que el estribillo se abra como una ventana.', 'c12 c4 c2', '', 'be7 be5 be6', 'mia')] },
        { t: 'Sostener y salir', si: 'Si cantás un estribillo entero y después tu voz suave sigue limpia.', logro: 'Una nota fuerte y larga, y una salida suave.', test: 'be8 be9', base: 'p8 n4 v6', sem: [
          s('Quedarse arriba', 'megafono', 'Que la nota larga termine tan abierta como empezó.', 'c12 c4 c2', 'be8 be7'),
          s('Soltar con onda', 'vibrato', 'Que la fuerza se afloje sin que la nota se caiga.', 'c4 c2 c12', 'be10', 'be7 be8 be10'),
          s('Volver a suave', 'registros', 'Que el paso de fuerte a suave parezca una decisión.', 'c2 c12 c4', 'be9', 'be8 be9 be6', 'k3'),
          s('Canción entera', 'empuje', 'Que el último estribillo suene igual de libre que el primero.', 'c12 c4 c2', '', 'be9 be10 be7', 'mia')] }] },
    { id: 'rasgado', tarde: 1, n: ['Efectos', 'voz rasposa'], sub: 'Rasgar un poco y volver a limpio.', cat: 'rasp', fu: ['aaenvid', 'aaen', 'caffier', 'halpern'], antes: [['terap', 0], ['mixta', 1]],
      pq: 'En cantantes con oficio, el rasgado sale de estructuras que vibran por encima de las cuerdas mientras la nota sigue abajo. Por eso cada ejercicio va de limpio a rasposo y vuelve a limpio. No encontré estudios de cómo enseñarlo a quien empieza: el orden y las dosis son de la app, cortos a propósito.',
      av: 'Es el programa donde más conviene que un maestro te escuche aunque sea una vez: el teléfono no distingue un rasgado sano de uno apretado. Va día por medio. Si pica, da tos o quedás con ronquera, pará; si la ronquera dura más de dos semanas, consultá a un especialista en voz.',
      niv: [
        { t: 'Conocer el rasgado', si: 'Si terminás tus prácticas sin ronquera y querés un color nuevo.', logro: 'Un rasgado corto y suave, y volver a la nota limpia.', test: 'ra2', base: 'n2 d1 p3', sem: [
          s('De dónde sale', 'rasgado', 'Que suene a puerta vieja, chiquito y sin apuro.', 'c2 c4 c1', 'ra1 ra2'),
          s('Un gruñido de juguete', 'rasgado', 'Que parezca un perrito jugando.', 'c4 c2 c12', 'ra3 ra4', 'ra2 ra4'),
          s('Prender y apagar', 'vuelve', 'Que la nota limpia de después suene igual a la de antes.', 'c2 c12 c4', 'ra5', 'ra4 ra5 ra2', 'k1'),
          s('Un condimento', 'vuelve', 'Que una sola palabra de tu canción raspe.', 'c4 c2 c1', '', 'ra5 ra4', 'mia')] },
        { t: 'Ponerlo en una frase', si: 'Si prendés y apagás el rasgado sin quedar con ronquera.', logro: 'Elegir qué palabra raspa.', test: 'ra4 ra5', base: 'p8 n3 d1', sem: [
          s('Una palabra', 'vuelve', 'Que se note qué palabra te importa.', 'c2 c4 c12', 'ra6 ra4'),
          s('El final', 'rasgado', 'Que la frase se deshaga como un papel.', 'c4 c1 c2', 'ra7', 'ra6 ra4 ra7'),
          s('Principio, medio, final', 'vuelve', 'Que nunca raspe dos veces en el mismo lugar.', 'c2 c12 c4', 'ra5', 'ra5 ra6 ra7', 'k3'),
          s('Tu canción', 'rasgado', 'Que el rasgado cuente algo.', 'c4 c2 c1', '', 'ra6 ra7 ra5', 'mia')] },
        { t: 'Cuánto y dónde', si: 'Si lo usás en una canción y al otro día tu voz suave sale limpia.', logro: 'Regular la cantidad y llevarlo un poco más arriba.', test: 'ra6 ra9', base: 'p5 n4 v6', sem: [
          s('Apenas', 'rasgado', 'Que casi no se sepa si raspó o no.', 'c2 c4 c12', 'ra9 ra6'),
          s('Más arriba, igual de corto', 'vuelve', 'Que arriba raspe sin sonar más fuerte.', 'c4 c12 c2', 'ra8', 'ra9 ra6 ra8'),
          s('Con contraste', 'vuelve', 'Que lo limpio suene más limpio al lado de lo rasposo.', 'c2 c4 c12', 'ra7', 'ra8 ra7 ra9', 'k3'),
          s('Canción entera', 'rasgado', 'Que lo guardes para el momento que lo pide.', 'c4 c2 c1', '', 'ra9 ra8 ra6', 'mia')] }] });

  // ---------- animaciones
  if (typeof Dibujos === 'undefined') return;
  const { pon, rec, lin, cir, reg } = Dibujos, { sin, cos, PI, abs, max, min, round } = Math;
  const boca = (g, tx, son) => ({ dur: 4, tx, son, eti: () => [[1, 47, 'Garganta', { c: 'g' }], [50, 47, 'Boca', { m: 1 }]], d(t) { // la boca como bocina
    const v = sin(t * 26) > 0; rec(5, v ? 21 : 22, 3, 2, -4.4); rec(5, v ? 26 : 25, 3, 2, -4.4);
    for (let x = 9; x <= 50; x++) { const h = 3.5 + (x > 22 ? (g - 3.5) * ((x - 22) / 28) ** 1.35 : 0); for (const q of [-1, 1]) { pon(x, 24 + q * h, 3.8); pon(x, 24 + q * (h + 1), 2); } }
    for (let k = 0; k < 4; k++) { const r = (t * 15 + k * 9) % 36, f = 1 - r / 36, a = g > 10 ? .85 : .42; for (let i = -14; i <= 14; i++) { const w = a * i / 14; pon(50 + r * cos(w), 24 + (r + (g > 10 ? 10 : 2)) * sin(w), (g > 10 ? 4.2 : 2.6) * f + .5); } } } });
  reg('megafono', 'La boca como megáfono', [['a', 'Abierta', boca(15, 'Boca abierta: el sonido se agranda', h => h.canta([[7, 2.6]], 'a', { brillo: 1, reg: 'p' }))], ['c', 'Cerrada', boca(5, 'Boca chica: se queda adentro', h => h.canta([[7, 2.6]], 'u', { reg: 'p' }))]],
    'En el belting la boca y la mandíbula se abren más que al cantar suave. Así el mismo aire suena más. No todos los cuerpos lo hacen igual: buscá la abertura que te quede cómoda.');
  const barras = (e, v, tx, son) => ({ dur: 4, tx, son, eti: () => [[25, 47, 'Aire que gastás', { m: 1 }], [66, 47, 'Volumen', { m: 1, c: 'r' }]], d(t) { const u = min(1, t / .7), b = (x, a, s) => { for (let i = 0; i < 12; i++) rec(x, 37 - i * 3, 16, 2, i < 12 * a * u + .4 * sin(t * 9 + x) ? s * 3.9 : 1); }; b(17, e, 1); b(58, v, -1); } });
  reg('empuje', 'Fuerte no es gritado', [['b', 'Belting', barras(.6, .92, 'Suena fuerte y rinde', h => h.canta([[7, 2.6]], 'a', { brillo: 1, reg: 'p' }))], ['g', 'Grito', barras(.95, .92, 'Suena parecido y gasta más', h => h.canta([[6, .5, 9], [9, 1.3], [9, .8, 4]], 'a', { brillo: 1, reg: 'p', ras: 'rrr' }))], ['s', 'Suave', barras(.25, .3, 'Poco aire, poco volumen', h => h.canta([[7, 2.6]], 'a', { reg: 'c', vol: .2 }))]],
    'En un estudio, cantantes con práctica llegaron a un volumen parecido al de personas gritando, con menos potencia de aire. La práctica apunta a eso: que rinda más, no a empujar más.');
  const corte = (k, tx, son) => ({ dur: 4, tx, son, eti: () => [[1, 9, 'Pliegues de arriba', { c: k === 'r' ? 'r' : 'g' }], [1, 47, 'Cuerdas vocales', { c: k === 'r' ? 'g' : 'r' }]], d(t) { // la laringe de frente
    const ve = k === 'c' ? max(0, sin(t * 7) ** 9) * 5 : 1 + 2.4 * max(0, sin(t * 24)), fa = k === 'r' ? 2.2 + 2.2 * max(0, sin(t * 8)) + .9 * sin(t * 31) : 12; for (let y = 10; y < 44; y++) for (let x = 14; x < 74; x++) { const q = abs(x - 43.5), a = abs(y - 19), c = abs(y - 33); let v = 0; if (a < 4.5 && q > fa + a * 1.1) v = k === 'r' && q < fa + a * 1.1 + 2 ? -4.4 : 2; if (c < 5 && q > ve + c * .9) v = q < ve + c * .9 + 2 ? k === 'r' ? 3.9 : -4.4 : 3; if (!v && q > 25) v = 1.5; if (v) pon(x, y, v); }
    for (let i = 0; i < 5; i++) { const y = 46 - (t * (k === 'c' ? 5 : 12) + i * 9) % 44; if (y < 27 || k !== 'c') pon(43.5 + sin(y * .5) * .8, y, 2.4); } } });
  reg('rasgado', 'De dónde sale el rasgado', [['l', 'Limpia', corte('l', 'Vibran solo las cuerdas', h => h.canta([[3, 2.6]], 'a', { reg: 'p' }))], ['r', 'Rasposa', corte('r', 'La nota sigue y arriba raspa', h => h.canta([[3, 2.6]], 'a', { reg: 'p', ras: 'r' }))], ['c', 'Crujido', corte('c', 'Pocos golpes, casi sin aire', h => h.canta([[0, 2.6]], 'a', { reg: 'p', ras: 'f' }))]],
    'Es la garganta vista de frente. En varios de los efectos rasposos que se filmaron, las cuerdas siguen dando la nota y lo que raspa es otra parte, más arriba. El crujido es distinto: son las cuerdas, muy lentas.');
  const onda = (ok, tx, son) => ({ dur: 4.6, tx, son, eti: () => [[15, 47, 'Limpia', { m: 1 }], [44, 47, 'Rasposa', { m: 1, c: 'r' }], [73, 47, ok ? 'Limpia' : 'Ronca', { m: 1, c: ok ? 'w' : 'r' }]], d(t) { const X = min(87, t / 4 * 88); for (let x = 0; x < 88; x++) { const z = x < 30 ? 0 : x < 58 ? 1 : ok ? 0 : 1, p = x > X, y = 21 + 10 * sin(x * .62) * (z ? .75 : 1) + (z ? 5 * sin(x * 2.3) + 3 * sin(x * 5.1) : 0); for (let j = 0; j < 2; j++) pon(x, y + j, p ? 1.3 : z ? -4 : 3.9); if (z && !p) pon(x, 21 + 13 * sin(x * 7.7), 2); } lin(29, 4, 29, 39, 1.8, 3); lin(58, 4, 58, 39, 1.8, 3); if (X < 87) cir(X, 21 + 10 * sin(X * .62), 1.6, 4.5); } });
  reg('vuelve', 'Tiene que volver limpia', [['ok', 'Vuelve', onda(1, 'Vas bien', h => h.canta([[3, 1.35], [3, 1.3], [3, 1.35]], 'o', { reg: 'p', ras: '.r.' }))], ['mal', 'No vuelve', onda(0, 'Alcanza por hoy', h => h.canta([[3, 1.35], [3, 1.3], [3, 1.35, 2.6]], 'o', { reg: 'p', ras: '.rr' }))]],
    'La nota de después dice más que la rasposa. Si vuelve limpia y sin esfuerzo, la dosis estuvo bien. Si queda ronca o con aire, terminá por ese día.');
})();
