// Programas: 6 ramas x 3 niveles x 20 días, con las fuentes en que se apoya cada uno.
const NUEVOS = [
  // ---------- Función vocal (Stemple). Notas y repeticiones: Kapsner-Smith y otros, 2015
  { id: 'f1', cat: 'calor', tipo: 'sosten', n: 'Sostener «ii»', reps: 2, nota: 'fa', voz: 'ii', dib: [[0, 8]],
    para: 'Primer ejercicio de función vocal: una nota lo más larga posible, casi sin volumen.',
    como: ['Escuchá la nota e inhalá sin apuro.', 'Cantá «ii» bajito, con cosquilleo en la nariz.', 'Aguantá todo lo que puedas sin apretar. Son dos veces.'],
    ojo: 'Lo más suave posible, pero con sonido claro. Si sale solo aire, subí apenas el volumen.' },
  { id: 'f2', cat: 'calor', n: 'Estirar hacia arriba', bpm: 60, reps: 2, tol: 2.2, syl: 'nou', todo: 'sube', pat: [[0, 5, 17]], zona: 0,
    para: 'Segundo ejercicio: estirar las cuerdas recorriendo todo tu rango.',
    como: ['Labios redondos y casi cerrados, como diciendo «nou».', 'Deslizá de tu nota más grave a la más aguda.', 'Despacio y suave. Tienen que vibrar los labios.'],
    ojo: 'Si la voz se corta en un punto, seguí deslizando. Con los días ese hueco se achica.' },
  { id: 'f3', cat: 'calor', n: 'Contraer hacia abajo', bpm: 60, reps: 2, tol: 2.2, syl: 'nou', todo: 'baja', pat: [[17, 5, 0]], zona: 0,
    para: 'Tercer ejercicio: el camino inverso, de la nota más aguda a la más grave.',
    como: ['Misma boca: «nou» con labios redondos.', 'Bajá despacio, sin dejar caer el sonido de golpe.', 'Llegá al grave con la garganta abierta.'],
    ojo: 'Al final no gruñas. Cortá cuando la nota deje de ser clara.' },
  { id: 'f4', cat: 'calor', tipo: 'sosten', n: 'Cinco notas largas', reps: 10, nota: 'escala', voz: 'o', dib: [[0, 2], [2, 2], [4, 2], [5, 2], [7, 2]],
    para: 'Cuarto ejercicio, el de fuerza: do, re, mi, fa y sol, cada una lo más larga posible.',
    como: ['Escuchá la nota y cantá «o» con labios redondos.', 'Sostenela todo lo que puedas, muy suave.', 'Van dos veces por nota.'],
    ojo: 'Es fuerza de resistencia, no de volumen. Si raspa, terminá por hoy.' },
  { id: 'f5', cat: 'calor', n: 'Lomas por el sorbete', bpm: 84, reps: 6, tol: 1.5, syl: 'uu', pat: [[0, 1, 5], [5, 1, 0], [0, 1, 5], [5, 1, 0], [0, 1, 5], [5, 1, 0]], zona: .2,
    para: 'Mover tono y volumen a la vez con el aire, no con la garganta.',
    como: ['Cantá «uu» por un sorbete fino.', 'Dibujá lomas: subís con un poco más de aire y bajás.', 'Que nada de aire escape por la nariz.'],
    ojo: 'Tapate la nariz un segundo: si el sonido se corta, el aire se iba por ahí.' },
  // ---------- Agudos
  { id: 'n3', cat: 'reg', n: 'Tobogán al agudo', bpm: 76, reps: 7, tol: .9, syl: ['uu', '', ''], pat: [[0, 1, 7], [7, 2], [7, 1, 0]], zona: .75,
    para: 'Llegar al agudo deslizando y quedarte dos tiempos.',
    como: ['Subí en un solo deslizamiento, sin escalón.', 'Sostené arriba con el mismo tamaño de sonido.', 'Bajá por el mismo camino.'],
    ojo: 'Si arriba se abre de golpe y suena fuerte, empezá más suave desde abajo.' },
  { id: 'n4', cat: 'reg', n: 'Agudo sostenido', bpm: 88, reps: 6, syl: 'mo', pat: [0, 4, 7, [12, 4], 7, 4, [0, 2]], zona: .2,
    para: 'Quedarte cuatro tiempos en la octava, cómodo y afinado.',
    como: ['Subí el arpegio liviano.', 'En la nota alta abrí un poco la vocal: de «o» hacia «a».', 'Bajá sin soltar el aire de golpe.'],
    ojo: 'Si la nota alta se cae al final, dale tres tiempos y volvé a cuatro mañana.' },
  { id: 'n5', cat: 'reg', n: 'Agudo que crece', bpm: 72, reps: 5, syl: 'a', pat: [[0, 6]], zona: .8, dina: 1,
    para: 'Cambiar el volumen en la zona alta sin que se mueva la nota.',
    como: ['Empezá en voz de cabeza, muy suave.', 'Crecé hasta la mitad y volvé.', 'Si aparece un quiebre, crecé menos.'],
    ojo: 'Es de lo más difícil del canto. Una versión chiquita y limpia vale más que una grande.' },
  { id: 'n6', cat: 'reg', n: 'Arpegio de novena', bpm: 112, reps: 6, syl: 'no', pat: [0, 4, 7, 12, 14, 12, 7, 4, [0, 2]], zona: .1,
    para: 'Pasar un escalón más allá de la octava y volver.',
    como: ['Pensá la nota más alta como parte del camino, no como la meta.', 'Un solo impulso de principio a fin.', 'Boca un poco más abierta arriba.'],
    ojo: 'Si no entra en tu rango, bajalo con «Más grave».' },
  // ---------- Mezcla
  { id: 'p5', cat: 'reg', n: 'Cinco notas sobre el paso', bpm: 88, reps: 7, syl: 'nei', pat: [0, 2, 4, 5, 7, 5, 4, 2, [0, 2]], zona: .7,
    para: 'Caminar nota por nota por la zona donde la voz cambia.',
    como: ['«Nei» con brillo y poco volumen.', 'Aligerá una nota antes de donde suele romperse.', 'Que todas las notas parezcan de la misma persona.'],
    ojo: 'Buscá que no se note el cambio. No importa con cuál de las dos voces cantes cada nota.' },
  { id: 'p6', cat: 'reg', n: 'Vocales en el paso', bpm: 72, reps: 7, syl: ['mi', 'me', 'ma', 'mo', 'mu'], pat: [0, 0, 0, 0, [0, 2]], zona: .7,
    para: 'Cambiar de vocal en la zona difícil sin cambiar de voz.',
    como: ['Una sola nota, cinco vocales.', 'Dejá cada vocal un poco parecida a la siguiente.', 'Mismo volumen en las cinco.'],
    ojo: 'La «a» tiende a engrosar la voz. Llevala un poco hacia «o».' },
  { id: 'p7', cat: 'reg', n: 'Quiebre a propósito', bpm: 84, reps: 6, tol: .8, syl: ['o', 'i', 'o', 'i', 'o'], pat: [0, 12, 0, 12, [0, 2]], zona: .15, reg: 'pcpcp',
    para: 'Sentir clarito la diferencia entre pecho y cabeza, como en el canto tirolés.',
    como: ['Abajo «o» con voz de hablar. Arriba «i» liviana.', 'Dejá que se quiebre: acá está permitido.', 'Suave en los dos lados.'],
    ojo: 'Es un juego para conocer tus dos voces. Después vas a aprender a disimular el salto.' },
  { id: 'p8', cat: 'reg', n: 'Crecer en el paso', bpm: 72, reps: 5, syl: 'o', pat: [[0, 6]], zona: .65, dina: 1,
    para: 'Pasar de voz liviana a voz llena, y volver, sobre una sola nota.',
    como: ['Empezá con un hilo de voz de cabeza.', 'Crecé sin que se note el cambio.', 'Volvé al hilo.'],
    ojo: 'Si salta, quedate en el volumen justo antes del salto y trabajá ahí.' },
  // ---------- Vibrato
  { id: 'v5', cat: 'vib', n: 'Columpio en tres velocidades', bpm: 63, reps: 5, tol: .8, syl: 'a', pat: [...Array(4).fill(.5), ...Array(6).fill(1 / 3), ...Array(8).fill(.25)].map((d, i) => [i % 2, d]).concat([[0, 2]]), zona: .35,
    para: 'Llevar la onda de lenta a rápida sin que se trabe.',
    como: ['Dos notas vecinas con una sola «a».', 'El pulso acelera dos veces.', 'En la nota final, soltá y dejá que siga sola.'],
    ojo: 'Si en la parte rápida se pega todo, bajá la velocidad con el botón.' },
  { id: 'v6', cat: 'vib', n: 'Vibrato al final de la frase', bpm: 76, reps: 6, tol: .9, syl: ['la', 'la', 'la', 'la'], pat: [0, 2, 4, [7, 5]], zona: .3, vib: 1,
    para: 'Usarlo donde más se usa: en la última nota larga.',
    como: ['Tres notas rectas que van hacia la cuarta.', 'En la larga, un tiempo recta y después soltás.', 'Dejá que la onda se apague con el volumen.'],
    ojo: 'No la fabriques con la mandíbula. Si no aparece, cantá la nota larga igual y seguí.' },
  { id: 'v7', cat: 'vib', n: 'Vibrato arriba', bpm: 72, reps: 6, tol: 1, syl: ['mo', 'mo', 'mo'], pat: [0, 7, [12, 5]], zona: .2, vib: 1,
    para: 'Que la onda siga suelta cuando la nota sube.',
    como: ['Subí liviano hasta la octava.', 'Abrí un poco la vocal y soltá.', 'Escuchá si la onda va igual de rápido que abajo.'],
    ojo: 'Arriba suele acelerarse. Menos aire la calma.' },
  // ---------- Armonía
  { id: 'h7', cat: 'armo', n: 'Voces que se abren', bpm: 72, reps: 6, syl: 'no', pat: [0, -1, -3, [-5, 3]], armo: [[0, 2, 4, [7, 3]]], zona: .5,
    para: 'Moverte al revés que la otra voz: ella sube, vos bajás.',
    como: ['Arrancan en la misma nota.', 'Cada paso las separa.', 'Terminan a una octava: escuchá cómo encaja.'],
    ojo: 'El impulso es seguir a la otra. Mirá tu línea, no la de ella.' },
  { id: 'h8', cat: 'armo', n: 'Sexta abajo', bpm: 76, reps: 6, syl: 'la', pat: [-5, -3, -1, -3, [-5, 2]], armo: [[4, 5, 7, 5, [4, 2]]], zona: .55,
    para: 'Una segunda voz más separada, cálida, muy usada en el bolero y el folclore.',
    como: ['La melodía va arriba y vos seis notas por debajo.', 'Se mueven juntas, en la misma dirección.', 'Cantá redondo y parejo.'],
    ojo: 'Al estar más lejos es más fácil perderse: buscá tu primera nota antes de entrar.' },
  { id: 'h9', cat: 'armo', n: 'Tensión y alivio', bpm: 72, reps: 6, syl: ['a', 'a', '', ''], pat: [[4, 2], [5, 2], [5, 1], [4, 3]], armo: [[[0, 2], [-7, 2], [0, 4]], [[7, 2], [9, 2], [7, 4]]], zona: .35,
    para: 'Sostener una nota que choca y resolverla. Es lo que pone la piel de gallina en un coro.',
    como: ['Los otros cambian de acorde y vos te quedás.', 'Aguantá el choque un tiempo entero.', 'Bajá medio tono y sentí el descanso.'],
    ojo: 'No escapes antes. El choque está bien.' },
  { id: 'h10', cat: 'armo', n: 'Quieto mientras se mueven', bpm: 72, reps: 6, syl: 'u', pat: [[0, 6]], armo: [[0, 2, 0, -1, [0, 2]]], zona: .4,
    para: 'Mantener tu nota aunque la otra voz pase muy cerca.',
    como: ['Tu nota no cambia nunca.', 'La otra se acerca y se aleja medio tono o un tono.', 'Escuchá el roce sin correrte.'],
    ojo: 'Si se te va, bajá el volumen de la guía o cantá un poco más fuerte.' },
  // ---------- Oído
  { id: 'o6', cat: 'oido', tipo: 'quiz', quiz: 'grado', n: '¿Qué lugar de la escala?', reps: 10,
    para: 'Reconocer si una nota descansa o empuja. Es lo que permite sacar melodías de oído.',
    como: ['Escuchás cuatro acordes y después una nota.', 'La 1 suena a casa. La 5, abierta. La 7 pide subir.', 'Elegí qué lugar ocupa.'], ojo: 'Cantá la nota y bajá hasta sentir que llegaste a casa. Contá los pasos.' },
  { id: 'o7', cat: 'oido', n: 'Cantá el salto', bpm: 72, reps: 8, syl: 'la', gen: 2, pide: 1, ciego: 1, zona: .25,
    para: 'Producir una distancia sin haberla oído antes: imaginarla y cantarla.',
    como: ['Oís solo la primera nota.', 'La pantalla te pide un salto, por ejemplo «quinta arriba».', 'Cantá las dos notas. Después aparecen las barras.'], ojo: 'Truco: la cuarta es el salto antes de «feliz» en el «Cumpleaños feliz». La quinta, el salto en el medio de «Estre-llita».' },
  { id: 'o8', cat: 'oido', n: 'Eco en menor', bpm: 84, reps: 8, syl: 'no', gen: 5, esc: [0, 2, 3, 5, 7, 8], ciego: 1, zona: .25,
    para: 'Retener frases en modo menor, el de muchas baladas, tangos y boleros.',
    como: ['Escuchá cinco notas.', 'Repetilas en tu turno.', 'Las barras aparecen después.'], ojo: 'La tercera nota de la escala es la que cambia el color. Cuidala.' },
  { id: 'o9', cat: 'oido', n: 'Eco con silencio', bpm: 84, reps: 7, syl: 'la', gen: 4, pausa: 4, ciego: 1, zona: .25,
    para: 'Guardar la melodía en la cabeza antes de cantarla.',
    como: ['Escuchá cuatro notas.', 'Hay cuatro tiempos de silencio: cantala por dentro.', 'Recién después cantala en voz alta.'], ojo: 'No la tararees en el silencio. Imaginala, con ritmo y todo.' },
];
for (const e of NUEVOS) { EX.push(e); BY[e.id] = e; }
BY.f6 = { ...BY.k3, id: 'f6', cat: 'calor', n: 'Canción por el sorbete', syl: 'uu', para: 'Llevar la soltura del sorbete a una melodía de verdad.', como: ['Cantá «Estrellita» por el sorbete, sin letra.', 'Marcá las frases con el aire.', 'Cuando salga fácil, probá con otra canción que sepas.'], ojo: 'El sonido sale chico: es normal. No empujes para agrandarlo.' };
EX.push(BY.f6);

// Lo que encontró cada trabajo, dicho sin exagerar. «t» es el tipo de estudio
const FUENTES = {
  kapsner: { c: 'Kapsner-Smith y otros, 2015', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4610291/', t: 'Ensayo con grupos al azar', r: '20 personas con ronquera o cansancio vocal. Las que hicieron ejercicios de función vocal o cantaron por un sorbete sintieron su voz mejor que las que esperaron sin hacer nada.', l: 'Pocas personas, y no eran cantantes aprendiendo.' },
  stemple: { c: 'Stemple y otros, 1994', u: 'https://pubmed.ncbi.nlm.nih.gov/7987430/', t: 'Ensayo con grupos al azar', r: '35 mujeres con voz sana. Tras 4 semanas de ejercicios de función vocal cambiaron su rango de notas y el tiempo que podían sostener un sonido. El grupo con ejercicios falsos no cambió.', l: 'Solo mujeres. Mide capacidad de la voz, no si cantan mejor.' },
  angadi: { c: 'Angadi, Croake y Stemple, 2019', u: 'https://pubmed.ncbi.nlm.nih.gov/29108674/', t: 'Revisión de 21 estudios', r: 'Todos los estudios hallaron efectos positivos de los ejercicios de función vocal y ninguno reportó daño.', l: 'Uno de los autores creó el método.' },
  dosis: { c: 'Bane y otros, 2019', u: 'https://pubmed.ncbi.nlm.nih.gov/28925286/', t: 'Ensayo con grupos al azar', r: '28 mujeres, 6 semanas, dos sesiones por día. Hacer cada ejercicio dos o cuatro veces mejoró el tiempo de sonido. Hacerlo una sola vez no alcanzó.', l: 'Con más repeticiones es más fácil abandonar.' },
  titze: { c: 'Titze, 2018, Journal of Singing', u: 'https://vocology.utah.edu/_resources/documents/major_benefits_of_sovtes_titze.pdf', t: 'Artículo de un especialista', r: 'Con la boca casi cerrada las cuerdas chocan menos, cuesta menos empezar el sonido y se puede deslizar hasta notas altas. También ayuda a evitar saltos de registro.', l: 'Explica el mecanismo. No compara alumnos.' },
  ejercicios: { c: 'Riquelme-Muñoz y otros, 2025', u: 'https://pubmed.ncbi.nlm.nih.gov/41058356/', t: 'Revisión de 20 estudios', r: 'En cantantes con formación, estos ejercicios y los calentamientos ordenados mejoraron sobre todo la comodidad, la resonancia y el tiempo de sonido.', l: 'Los propios autores piden métodos más parejos y más participantes.' },
  roubeau: { c: 'Roubeau, Henrich y Castellengo, 2009', u: 'https://www.lam.jussieu.fr/Membres/Castellengo/publications/2009a-Vocal-Registers-revisited_Engl.pdf', t: 'Mediciones en 42 personas', r: 'La voz de pecho y la de cabeza son dos formas distintas de vibrar. Comparten cerca de una octava donde podés usar cualquiera de las dos.', l: 'Describe cómo funciona. No prueba ejercicios.' },
  castellengo: { c: 'Castellengo, Chuberre y Henrich, 2004', u: 'https://www.lam.jussieu.fr/Membres/Castellengo/publications/2004d-Voix%20mixte-ISMA.pdf', t: 'Mediciones en 5 profesionales', r: 'La voz mixta no apareció como una tercera forma de vibrar: cada sonido se hacía con pecho o con cabeza, suavizado para que no se note.', l: 'Muy pocos cantantes. Otro trabajo, de 2023, sí le ve rasgos propios.' },
  lee: { c: 'Lee y otros, 2023', u: 'https://pubmed.ncbi.nlm.nih.gov/33518476/', t: 'Mediciones de laboratorio', r: 'Encontró que la voz mixta tiene rasgos propios y un sonido intermedio entre pecho y falsete.', l: 'Contradice en parte al trabajo de 2004: el tema sigue abierto.' },
  murbe: { c: 'Mürbe y otros, 2007', u: 'https://pubmed.ncbi.nlm.nih.gov/16876980/', t: 'Seguimiento de 22 alumnos', r: 'Tras 3 años de estudio, los vibratos de menos de 5,2 ondas por segundo se aceleraron, los de más de 5,8 se calmaron y los irregulares se emparejaron.', l: 'Fue canto clásico y en años, no en semanas.' },
  mitchell: { c: 'Mitchell y Kenny, 2010', u: 'https://pubmed.ncbi.nlm.nih.gov/19850446/', t: 'Seguimiento de 15 alumnos', r: 'En 2 años de formación el vibrato se hizo más amplio y más regular.', l: 'No separa qué ejercicio lo logró.' },
  moorcroft: { c: 'Moorcroft y Kenny, 2012', u: 'https://pubmed.ncbi.nlm.nih.gov/22521322/', t: 'Antes y después, 12 cantantes', r: 'Calentar 25 minutos volvió el vibrato más regular y moderó los muy rápidos y los muy lentos.', l: 'Es un efecto inmediato, en cantantes ya formadas.' },
  berglin: { c: 'Berglin, Pfordresher y Demorest, 2022', u: 'https://journals.sagepub.com/doi/full/10.1177/03057356211026730', t: 'Ensayo con grupos al azar', r: '75 adultos que desafinaban. 20 minutos viendo su tono en pantalla mejoraron la afinación más que practicar solo de oído.', l: 'Fue una sola sesión. No sabe cuánto dura el efecto.' },
  blanco: { c: 'Blanco, Tassani y Ramírez, 2021', u: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.684693/full', t: 'Experimento con 47 personas sin formación', r: 'Ver el tono en vivo ayudó a aprender y a retener. Oír una voz humana como modelo también ayudó a afinar.', l: 'La voz de esta app es sintética, no humana.' },
  zarate: { c: 'Zarate y otros, 2010', u: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0011181', t: 'Entrenamiento con grupo de control', r: 'Seis sesiones de puro oído afinaron el oído, pero no mejoraron la voz. Por eso acá cada ejercicio de escuchar va con uno de cantar.', l: 'Personas sin formación musical y un entrenamiento de dos semanas.' },
  crocco: { c: 'Crocco y Meyer, 2021, Journal of Singing', u: 'https://www.nats.org/_Library/JOS_On_Point/JOS_077_5_2021_693.pdf', t: 'Revisión para maestros de canto', r: 'Recomienda metas claras, consignas cortas sobre el resultado del sonido y retirar la corrección de a poco, para que aprendas a juzgarte.', l: 'Se apoya sobre todo en estudios de otros movimientos.' },
  nix: { c: 'Nix, 2017, Journal of Singing', u: 'https://www.nats.org/_Library/JOS_On_Point/JOS-074-2-2017-215_-_Best_Practices-Exercise_Physiology_-_Nix.pdf', t: 'Artículo de un especialista', r: 'Propone empezar repitiendo lo mismo y después mezclar ejercicios. Mezclar sale peor en el momento, pero se aprende mejor.', l: 'Aclara que hay pocos estudios hechos con la voz.' },
  steinhauer: { c: 'Steinhauer y Eichhorn, 2025', u: 'https://pubmed.ncbi.nlm.nih.gov/37210322/', t: 'Ensayo con grupos al azar', r: '92 adultos aprendiendo un sonido nuevo. Repetir en bloque sirvió a corto plazo. Mezclar y corregir menos sirvió para aprender a largo plazo.', l: 'Tenían entre 55 y 80 años.' },
  ragsdale: { c: 'Ragsdale y otros, 2022', u: 'https://pubmed.ncbi.nlm.nih.gov/32891479/', t: 'Estudio piloto, 9 estudiantes', r: 'Con 5 o 10 minutos de calentamiento ya sintieron que cantaban más fácil.', l: 'Muy pocas personas.' },
  damario: { c: "D'Amario y otros, 2020", u: 'https://pubmed.ncbi.nlm.nih.gov/30149974/', t: 'Seguimiento de un quinteto', r: 'Afinar en grupo no sigue una fórmula: el quinteto fue ajustando según la obra y lo que oía.', l: 'Un solo grupo.' },
};

// Cada nivel: 4 semanas de 5 días. cal: calentamientos; nu: ejercicios nuevos en bloque; mz: mezcla; ap: aplicar
const s = (t, an, foco, cal, nu, mz = '', ap = '') => ({ t, an, foco, cal, nu, mz, ap });
const RAMAS = [
  { id: 'agudas', n: ['Notas', 'agudas'], sub: 'Encontrá tu zona alta sin forzar.', cat: 'reg', fu: ['titze', 'stemple', 'roubeau'],
    pq: 'El agudo sale de estirar las cuerdas, no de empujar más aire. Los deslizamientos con la boca casi cerrada dejan subir con menos choque.',
    niv: [
      { t: 'Despertar la voz de cabeza', si: 'Si las notas altas te salen gritadas, con aire o no te salen.', logro: 'Tocar tu zona alta suave y sin tensión.', test: 'n1 p2', sem: [
        s('Un sonido chiquito', 'cuerdas', 'Que el sonido quede fino y lejano, como alguien que llama desde otra cuadra.', 'c4 c2 c10', 'p2 n1 a4'),
        s('Subir sin peso', 'sorbete', 'Que la nota de arriba dure lo mismo y suene igual de chica que la de abajo.', 'c2 c4 c1', 'n2', 'p2 n1 n2'),
        s('Cruzar hacia arriba', 'practica', 'Que quien te oiga no sepa cuál nota era la difícil.', 'c4 c10 c2', 'p1', 'n1 p1 a4', 'k1'),
        s('Llevarlo a una canción', 'vocales', 'Que la frase alta suene a charla, no a esfuerzo.', 'c2 c4 c8', '', 'p2 n2 p1', 'mia')] },
      { t: 'Conectar abajo con arriba', si: 'Si llegás al agudo, pero se nota un salto o se corta.', logro: 'Subir una octava y volver con un mismo sonido.', test: 'p1 g2', sem: [
        s('El puente', 'registros', 'Que el sonido sea una sola línea dibujada sin levantar el lápiz.', 'c4 c2 c6', 'p1 p4 g2'),
        s('Deslizar y quedarse', 'mezcla', 'Que la nota larga suene como si siguieras deslizando.', 'c4 c10 c1', 'n3', 'p1 g2 n3'),
        s('Toda la octava', 'practica', 'Que la escala termine más liviana de lo que empezó.', 'c2 c4 c6', 'a7', 'p4 n3 a7', 'k3'),
        s('Tu canción, un tono más arriba', 'vocales', 'Que la frase alta suene igual de cerca que la baja.', 'c4 c2 c10', '', 'p1 n3 g2', 'mia')] },
      { t: 'Sostener y dar forma', si: 'Si ya subís la octava sin quiebre.', logro: 'Quedarte en el agudo, crecer y apagar.', test: 'n4 n6', sem: [
        s('Cuatro tiempos arriba', 'cuerdas', 'Que la nota larga llegue a la pared de enfrente sin crecer.', 'c4 c2 c6', 'n4 g2 d2'),
        s('Un escalón más', 'vocales', 'Que la nota más alta suene de paso.', 'c4 c1 c2', 'n6', 'n4 n6 g2'),
        s('Volumen en el agudo', 'volumen', 'Que el sonido se acerque y se aleje, como un auto que pasa.', 'c2 c4 c10', 'n5', 'n4 n5 n6', 'k3'),
        s('El momento alto de tu canción', 'practica', 'Que el público se incline a escuchar la nota alta.', 'c4 c2 c6', '', 'n4 n5 p4', 'mia')] }] },
  { id: 'mixta', n: ['Dominio de la', 'voz mixta'], sub: 'Uní pecho y cabeza sin quiebre.', cat: 'reg', fu: ['roubeau', 'castellengo', 'lee', 'titze'],
    pq: 'Pecho y cabeza comparten cerca de una octava. La mezcla se entrena ahí, aprendiendo a disimular el paso de una a la otra.',
    niv: [
      { t: 'Reconocer tus dos voces', si: 'Si no sabés bien cuál es tu voz de pecho y cuál la de cabeza.', logro: 'Pasar de una a otra cuando querés.', test: 'p4 p7', sem: [
        s('Pecho y cabeza', 'registros', 'Que se oigan dos personajes distintos, uno abajo y otro arriba.', 'c4 c3 c10', 'p2 p7 c9'),
        s('El paso lento', 'mezcla', 'Que el camino entre las dos notas se oiga entero.', 'c4 c1 c2', 'p4', 'p2 p4 p7'),
        s('Primer brillo', 'practica', 'Que el sonido suene cerca, como si hablaras a un metro.', 'c12 c4 c2', 'p3', 'p3 p4 p2', 'k1'),
        s('Dos voces, una canción', 'sorbete', 'Que elijas vos dónde cambiar, y no la canción.', 'c4 c2 c9', '', 'p3 p4 p7', 'mia')] },
      { t: 'Repartir el cambio', si: 'Si conocés tus dos voces, pero se nota el salto.', logro: 'Cruzar la zona de paso nota por nota, pareja.', test: 'p3 p5', sem: [
        s('Brillo que no pesa', 'mezcla', 'Que el sonido tenga filo, no fuerza.', 'c4 c12 c9', 'p3 p1 s2'),
        s('Caminar por el paso', 'brillo', 'Que todas las notas parezcan de la misma persona.', 'c4 c2 c6', 'p5', 'p3 p1 p5'),
        s('Saltar por encima', 'practica', 'Que la bajada suene igual de cuidada que la subida.', 'c12 c4 c1', 'g2', 'p5 p3 g2', 'k3'),
        s('En la canción', 'vocales', 'Que la letra se entienda igual en la parte alta.', 'c4 c2 c9', '', 'p1 p5 p3', 'mia')] },
      { t: 'Elegir el color', si: 'Si ya cruzás sin quiebre y querés más matices.', logro: 'Cambiar vocal y volumen en el paso sin que se rompa.', test: 'p6 p8', sem: [
        s('Todas las vocales', 'vocales', 'Que las cinco vocales tengan el mismo tamaño.', 'c4 c12 c2', 'p6 p5 g2'),
        s('De hilo a voz llena', 'volumen', 'Que nadie pueda decir en qué momento cambiaste.', 'c4 c2 c10', 'p8', 'p6 p8 p3'),
        s('Más lejos', 'practica', 'Que la frase entera vaya en una sola dirección.', 'c4 c6 c2', 'n6', 'p8 p6 n6', 'k3'),
        s('Dos versiones de tu canción', 'brillo', 'Que una versión suene íntima y otra abierta, con las mismas notas.', 'c4 c2 c12', '', 'p6 p8 g2', 'mia')] }] },
  { id: 'vibrato', n: ['Vibrato', 'pro'], sub: 'De la nota recta a la onda pareja.', cat: 'vib', fu: ['murbe', 'mitchell', 'moorcroft'],
    pq: 'El vibrato se regula con los meses de estudio, y calentar bien lo empareja en el momento. No encontré ningún ensayo que compare ejercicios de vibrato: los pulsos son costumbre de maestros, no un método probado.',
    niv: [
      { t: 'Nota recta y pulsos', si: 'Si no tenés vibrato o la nota larga tiembla.', logro: 'Sostener recto y alternar dos notas parejas.', test: 'd2 v3', sem: [
        s('Primero, firme', 'vibrato', 'Que la nota parezca una línea trazada con regla.', 'c2 c4 c1', 'd2 v1 s3'),
        s('El columpio', 'aire', 'Que el vaivén sea parejo, como un columpio con alguien liviano.', 'c4 c2 c12', 'v2', 'd2 v1 v2'),
        s('Soltar', 'practica', 'Que la nota quede flotando y no la empujes.', 'c1 c4 c2', 'v3', 'v1 v2 v3', 'k2'),
        s('Buscarlo en la canción', 'vibrato', 'Que la última nota de cada frase respire.', 'c4 c2 c1', '', 'd2 v2 v3', 'mia')] },
      { t: 'Soltar la onda', si: 'Si a veces aparece, pero no cuando querés.', logro: 'Pasar de recta a ondulada a voluntad.', test: 'v3 v4', sem: [
        s('Que aparezca', 'vibrato', 'Que la onda nazca sola, como el eco de la nota.', 'c4 c2 c1', 'v3 v2 d1'),
        s('Recta y después suelta', 'volumen', 'Que se oiga el momento justo en que la nota se suelta.', 'c2 c4 c12', 'v4', 'v3 v4 d1'),
        s('Tres velocidades', 'practica', 'Que la onda acelere sin ponerse nerviosa.', 'c4 c1 c2', 'v5', 'v4 v5 v3', 'k2'),
        s('Elegir las notas', 'aire', 'Que solo ondulen las palabras que importan.', 'c4 c2 c1', '', 'v3 v4 v5', 'mia')] },
      { t: 'Usarlo en la música', si: 'Si lo encendés cuando querés en notas cómodas.', logro: 'Vibrato en finales de frase y en notas altas.', test: 'v4 v6', sem: [
        s('Final de frase', 'vibrato', 'Que la frase termine como una puerta que se cierra despacio.', 'c4 c2 c6', 'v4 v6 a4'),
        s('Con volumen', 'volumen', 'Que la onda siga igual cuando el sonido crece.', 'c2 c4 c1', 'd1', 'v6 v4 d1'),
        s('Arriba', 'cuerdas', 'Que la nota alta ondule al mismo paso que la baja.', 'c4 c10 c2', 'v7', 'v6 v7 v4', 'k2'),
        s('Tu estilo', 'practica', 'Que el vibrato parezca una decisión tuya.', 'c4 c2 c6', '', 'v6 v7 d1', 'mia')] }] },
  { id: 'terap', n: ['Calentamiento', 'terapéutico'], sub: 'Soltura y resistencia para la voz.', cat: 'calor', fija: 1, fu: ['kapsner', 'stemple', 'angadi', 'dosis', 'ejercicios'],
    pq: 'Es la rama con más respaldo. El nivel intermedio sigue los cuatro ejercicios de función vocal de Joseph Stemple, con dos repeticiones de cada uno, como en los estudios.',
    av: 'No es un tratamiento médico. Si la ronquera dura más de tres semanas, o hay dolor, consultá a un otorrinolaringólogo o a un fonoaudiólogo.',
    niv: [
      { t: 'Soltar', si: 'Si terminás con la garganta cansada o nunca calentás.', logro: 'Cantar y hablar con menos esfuerzo.', test: 'f1', sem: [
        s('Boca casi cerrada', 'sorbete', 'Que los labios cosquilleen todo el tiempo.', 'r1', 'c2 c3 t2'),
        s('Burbujas y lomas', 'aire', 'Que las burbujas salgan parejas, ni muchas ni pocas.', 'r1', 't1 f5 c7'),
        s('Una melodía', 'practica', 'Que se reconozca la canción aunque no tenga letra.', 'r2', 'f5 f6 c8'),
        s('Tu rutina de diez minutos', 'cuerdas', 'Que al terminar hables más fácil que al empezar.', 'r2', 'c10 f5 f6')] },
      { t: 'Función vocal', si: 'Si ya calentás y querés una voz que rinda más.', logro: 'Sostener más tiempo un sonido suave y claro.', test: 'f1', sem: [
        s('Los cuatro ejercicios', 'cuerdas', 'Que el sonido sea lo más suave posible y siempre claro.', 'r1', 'f1 f2 f3 f4'),
        s('Más largo, no más fuerte', 'aire', 'Que el final de la nota suene igual que el principio.', 'r2', 'f1 f2 f3 f4'),
        s('Sin huecos', 'sorbete', 'Que el deslizamiento no tenga cortes.', 'r1', 'f1 f2 f3 f4'),
        s('Pareja', 'volumen', 'Que las cinco notas duren casi lo mismo.', 'r2', 'f1 f2 f3 f4')] },
      { t: 'Resistencia', si: 'Si completaste función vocal y cantás seguido.', logro: 'Llegar con voz al final de una canción larga.', test: 'f1', sem: [
        s('Base y nota larga', 'aire', 'Que la nota larga suene tan suave como los ejercicios.', 'r3', 'f1 f2 f3 f4 d2'),
        s('Base y escala', 'cuerdas', 'Que la escala entera tenga el mismo tamaño.', 'r2', 'f1 f2 f3 f4 a7'),
        s('Base y volumen', 'volumen', 'Que crecer no cambie el color del sonido.', 'r3', 'f1 f2 f3 f4 d1'),
        s('Base y canción', 'practica', 'Que la última estrofa suene como la primera.', 'r2', 'f1 f2 f3 f4 mia')] }] },
  { id: 'armonia', n: ['Armonía', 'y trío'], sub: 'Tu voz dentro de un arreglo.', cat: 'armo', fu: ['damario', 'berglin', 'nix'],
    pq: 'Hacer segunda voz es sostener tu melodía mientras otra te tienta. Hay pocos estudios sobre cómo enseñarlo: el orden sigue la costumbre de los coros, de lo más estable a lo más movido.',
    av: 'Necesitás audífonos: así oís las otras voces y el micrófono oye solo la tuya.',
    niv: [
      { t: 'Sostener tu nota', si: 'Si te vas a la melodía principal apenas la oís.', logro: 'Mantener una tercera contra otra voz.', test: 'h1 h2', sem: [
        s('Contra una nota fija', 'acorde', 'Que se oigan dos sonidos y no uno solo.', 'c3 c9 c2', 'h1 a4 a1'),
        s('Tercera arriba', 'afinar', 'Que las dos voces suenen apoyadas, sin temblor entre ellas.', 'c9 c3 c12', 'h2', 'h1 h2 a4'),
        s('Tercera abajo', 'practica', 'Que tu voz sea el piso y no el protagonista.', 'c2 c3 c9', 'h3', 'h1 h2 h3', 'k1'),
        s('Segunda voz en tu canción', 'acorde', 'Que la melodía original se siga oyendo clara.', 'c9 c2 c3', '', 'h2 h3 h1', 'mia')] },
      { t: 'Cantar en trío', si: 'Si ya mantenés una tercera sin perderte.', logro: 'Cantar cualquiera de las tres partes.', test: 'h4 h6', sem: [
        s('Grave y medio', 'acorde', 'Que tu voz se pierda dentro del acorde.', 'c3 c9 c2', 'h5 h4 h2'),
        s('La voz de arriba', 'afinar', 'Que la nota alta brille sin tapar.', 'c9 c4 c3', 'h6', 'h4 h5 h6'),
        s('Direcciones contrarias', 'practica', 'Que se oiga el espacio que se abre entre las voces.', 'c2 c3 c12', 'h7', 'h7 h4 h6', 'k2'),
        s('Cambiar de silla', 'oido', 'Que puedas entrar en cualquier parte al primer intento.', 'c9 c3 c2', '', 'h4 h6 h7', 'mia')] },
      { t: 'Tensión y roce', si: 'Si cantás las tres partes del trío.', logro: 'Sostener choques y resolverlos.', test: 'h8 h9', sem: [
        s('Sextas', 'acorde', 'Que las dos voces viajen juntas a distancia.', 'c3 c9 c2', 'h8 h7 h4'),
        s('Tensión y alivio', 'afinar', 'Que se sienta el alivio cuando la nota baja.', 'c9 c2 c12', 'h9', 'h8 h9 h7'),
        s('Muy cerca', 'practica', 'Que el roce suene buscado y no a error.', 'c3 c12 c9', 'h10', 'h9 h10 h8', 'k3'),
        s('Tu propio arreglo', 'oido', 'Que tu segunda voz aporte algo que la canción no tenía.', 'c9 c3 c2', '', 'h8 h9 h10', 'mia')] }] },
  { id: 'oido', n: ['Entrenamiento', 'auditivo'], sub: 'Escuchá mejor para cantar mejor.', cat: 'oido', fu: ['zarate', 'berglin', 'blanco'],
    pq: 'Entrenar solo el oído no alcanza para cantar afinado. Por eso acá cada ejercicio de escuchar va seguido de uno de cantar.',
    niv: [
      { t: 'Oír y repetir', si: 'Si te cuesta saber si subiste o bajaste.', logro: 'Repetir tres notas sin verlas.', test: 'a2 o4', sem: [
        s('Arriba o abajo', 'oido', 'Que tu nota y la guía parezcan una sola.', 'c3 c7 c2', 'o1 a1 o4'),
        s('Alegre o triste', 'afinar', 'Que el eco vuelva igual que salió.', 'c9 c3 c7', 'o3', 'a1 a2 o4'),
        s('Distancias', 'practica', 'Que la segunda nota caiga justo, sin buscarla.', 'c2 c9 c3', 'o2 a4', 'a2 o4 a4', 'k1'),
        s('De oído', 'acorde', 'Que puedas tararear una publicidad después de oírla una vez.', 'c3 c12 c9', '', 'o4 a2 a4', 'mia')] },
      { t: 'Imaginar antes de cantar', si: 'Si repetís tres notas, pero no cinco.', logro: 'Cantar un salto que te piden, sin oírlo.', test: 'o7 o5', sem: [
        s('Saltos por nombre', 'oido', 'Que la nota ya esté sonando en tu cabeza cuando abras la boca.', 'c3 c9 c2', 'o7 o2 a5'),
        s('Cinco notas', 'afinar', 'Que recuerdes el dibujo y no nota por nota.', 'c9 c12 c3', 'o5', 'o7 o5 a8'),
        s('Medio tono', 'practica', 'Que el paso chiquito se oiga chiquito.', 'c2 c3 c9', 'a6', 'o5 a6 o7', 'k3'),
        s('Sacar una melodía', 'oido', 'Que encuentres la primera nota de tu canción sin ayuda.', 'c3 c9 c12', '', 'o7 o5 a6', 'mia')] },
      { t: 'Memoria y escala', si: 'Si cantás saltos por su nombre.', logro: 'Retener frases y saber dónde está la nota «casa».', test: 'o8 o9', sem: [
        s('La nota casa', 'acorde', 'Que sientas hacia dónde quiere ir cada nota.', 'c3 c9 c2', 'o6 o5 a6'),
        s('En menor', 'afinar', 'Que el color triste se note en una sola nota.', 'c9 c2 c3', 'o8', 'o8 a6 o7'),
        s('Guardar en silencio', 'oido', 'Que el silencio también tenga melodía.', 'c12 c3 c9', 'o9', 'o9 o8 a5', 'k2'),
        s('Todo de memoria', 'practica', 'Que cantes la frase como si fuera tuya.', 'c3 c9 c2', '', 'o8 o9 o7', 'mia')] }] },
];
const NIVELES = ['Básico', 'Intermedio', 'Avanzado'], DIAS = 20;
const SEMANAS = [
  ['Aprender', 'Cada ejercicio por separado, con tu línea en pantalla.'], ['Alternar', 'Los ejercicios se turnan y en una de cada dos vueltas cantás sin ver tu línea.'],
  ['Mezclar', 'Orden sorpresa y otras vocales. Ves tu línea recién al terminar cada vuelta.'], ['Aplicar', 'Sin línea. Primero te juzgás vos, después ves el puntaje, y lo llevás a tu canción.'],
];
// Arma la lista de un día. Pasos especiales: an|animación, pr|ejercicio (prueba), mz|orden|ver|ejercicios
function planDia(rama, nv, k) {
  const N = rama.niv[nv], w = Math.floor(k / 5), d = k % 5, q = N.sem[w], L = x => x ? x.split(' ') : [], gira = (a, n) => a.map((_, i) => a[(i + n) % a.length]), cal = L(q.cal), suave = rama.tarde && d % 2, nu = suave ? L(N.base) : L(q.nu), tests = k === 0 || k === DIAS - 1 ? L(N.test) : [], out = [];
  if (!d) out.push('an|' + q.an);
  out.push(cal[d % cal.length]); if (!rama.fija) out.push(cal[(d + 1) % cal.length]); if (rama.tarde) out.push('su1'); // belting y rasgado: lo fuerte va día por medio, entre dos pruebas de voz suave
  out.push(...tests.map(t => 'pr|' + t));
  if (rama.fija) out.push(...nu.filter(i => !tests.includes(i)));
  else {
    out.push(...gira(nu, d).filter(i => !tests.includes(i)).slice(0, tests.length ? 1 : 3)); const mz = L(q.mz);
    if (mz.length && !tests.length && !suave) out.push(`mz|${w === 1 ? 'serie' : 'azar'}|${['', 'alt', 'tras', 'no'][w]}|${mz.join(',')}`);
    // repaso: volver a algo de días anteriores, o al primero del día en la semana 1
    const viejos = [...new Set([...N.sem.slice(0, w).flatMap(x => L(x.nu)), ...(w ? L(N.test) : nu)])].filter(i => !BY[i].tipo && !BY[i].frases && !(rama.tarde && BY[i].fuerte) && !mz.includes(i) && (!w || !out.includes(i)));
    if (viejos.length) out.push(`co|${viejos[d % viejos.length]}|5`);
    if (rama.tarde ? w === 3 && !suave : w === 3 || d % 2) out.push(q.ap || 'mia');
  }
  if (rama.tarde && !suave) out.push('su2'); if (out.at(-1) !== 'c5') out.push('c5'); return out;
}
if (typeof module !== 'undefined') module.exports = { NUEVOS, FUENTES, RAMAS, NIVELES, DIAS, planDia };
