(function SoloGame() {
'use strict';

/* EDITORIAL_GLOBAL_20261104 — Correcciones compartidas por todos los modos.
   El banco original es mutable y se conserva el orden/ID de cada pregunta.
   Los enunciados editados y alias correctos se usan en clásico, individual,
   VS y online. No se elimina ningún registro ni se cambian identificadores. */
(function() {
 const bank=(window.GAME_BANK||[]).concat(window.TRIVIA_BONUS_QUIZ||[]);
 const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const updated={questions:0,shortAnswers:0,country:0,aliasesRemoved:0,options:0};
 const rewrites=[
  ['¿Qué capital europea acogió la cumbre del clima de 2015 donde se adoptó el Acuerdo de París?','¿En qué capital europea se adoptó el acuerdo internacional sobre el clima de diciembre de 2015?','París'],
  ['¿Qué material incorporaron Picasso y Braque a algunas obras cubistas mediante papeles pegados?','¿Qué material cotidiano, recortado y pegado, utilizaron Picasso y Braque para crear collages cubistas?','Papel'],
  ['¿Qué película de 2015 muestra al astronauta Mark Watney cultivando patatas en Marte?','¿Qué película de 2015 narra la supervivencia de Mark Watney, un astronauta abandonado en el planeta rojo?','Marte',['El marciano','The Martian']],
  ['¿Qué filme de George A. Romero presenta zombis en un centro comercial de Pensilvania?','¿Qué película de 1978 dirigida por George A. Romero transcurre en un centro comercial asediado por muertos vivientes?','Zombi',['Dawn of the Dead']],
  ['¿Qué pueblo de Malí construyó la Gran Mezquita de Djenné con adobe?','¿Qué material de construcción tradicional predomina en la Gran Mezquita de Djenné, en Malí?','Adobe'],
  ['¿Qué es una ciudad dormitorio?','¿Cómo se llama una localidad residencial cuyos habitantes trabajan mayoritariamente fuera de ella?','Ciudad dormitorio'],
  ['¿Qué criterio de Gaussen identifica un mes seco en un climograma?','¿Qué criterio de aridez considera seco un mes cuando la precipitación no supera el doble de la temperatura?','Gaussen',['Índice de Gaussen','Criterio de Gaussen']],
  ['¿A qué se refiere la expresión «transición demográfica»?','¿Cómo se denomina el paso histórico de tasas altas de natalidad y mortalidad a otras bajas?','Transición demográfica'],
  ['¿Qué mecanismo explica la formación de la brisa marina durante el día?','¿Qué viento local sopla de mar hacia tierra durante el día por la diferencia de calentamiento?','Brisa marina'],
  ['¿Qué se entiende por población activa?','¿Cómo se denomina el conjunto de personas ocupadas y desempleadas que buscan trabajo?','Población activa'],
  ['¿En qué obra literaria aparece el personaje de Nemo?','¿Qué novela de Julio Verne narra la supervivencia de cinco náufragos en una isla del Pacífico?','La isla misteriosa',['La isla misteriosa de Julio Verne']],
  ['¿En qué novela de Julio Verne aparece el submarino Nautilus?','¿Qué submarino ficticio capitanea Nemo en las novelas de Julio Verne?','Nautilus',['El Nautilus']],
  ['¿En qué novela de Verne aparece el capitán Nemo?','¿En qué novela de Julio Verne aparece por primera vez el capitán Nemo?','Veinte mil leguas',['Veinte mil leguas de viaje submarino']],
  ['¿Qué obra de Horacio Quiroga incluye relatos como «La gallina degollada»?','¿Qué escritor uruguayo es autor del célebre cuento «La gallina degollada»?','Horacio Quiroga',['Quiroga']],
  ['¿Qué novela de Yuri Herrera imagina un viaje entre México y Estados Unidos con resonancias míticas?','¿Qué escritor mexicano publicó «Señales que precederán al fin del mundo», novela sobre migración y mitología?','Yuri Herrera',['Herrera']],
  ['¿Qué novela de Ocean Vuong está escrita como una carta dirigida a una madre que no sabe leer?','¿Qué escritor de origen vietnamita publicó una novela epistolar dirigida a su madre que no sabe leer?','Ocean Vuong',['Vuong']],
  ['¿Qué novela de Becky Chambers inaugura la serie Wayfarers con una tripulación espacial diversa?','¿Qué escritora inició la saga de ciencia ficción Wayfarers, centrada en una tripulación espacial diversa?','Becky Chambers',['Chambers']]
 ];
 const map=new Map(rewrites.map(([before,...rest])=>[before,rest]));
 const shorter=new Map([
  ['Antemio de Tralles e Isidoro de Mileto','Antemio e Isidoro'],
  ['Movimiento de independencia de la India','Movimiento independentista indio'],
  ['Sindicato Democrático de Estudiantes','Sindicato Democrático'],
  ['Comisaría General de Abastecimientos y Transportes','Comisaría de Abastecimientos'],
  ['Tribunal Penal Internacional para la ex Yugoslavia','TPIY'],
  ['Declaración de los Derechos del Hombre y del Ciudadano','Declaración de Derechos del Hombre'],
  ['Ley de Sucesión en la Jefatura del Estado','Ley de Sucesión'],
  ['María Cristina de Borbón-Dos Sicilias','María Cristina'],
  ['La lección de anatomía del doctor Tulp','La lección de anatomía'],
  ['Bodegón con limones, naranjas y una rosa','Bodegón de Zurbarán'],
  ['Los cuatro libros de la arquitectura','Los cuatro libros'],
  ['marco convertible de Bosnia y Herzegovina','Marco convertible'],
  ['dírham de los Emiratos Árabes Unidos','Dírham'],
  ['Línea internacional de cambio de fecha','Línea de cambio de fecha'],
  ['La vida invisible de Eurídice Gusmão','La vida invisible'],
  ['La llegada de un tren a la estación de La Ciotat','Llegada de un tren'],
  ['La chica que saltaba a través del tiempo','La chica que saltaba en el tiempo'],
  ['El tío Boonmee recuerda sus vidas pasadas','El tío Boonmee'],
  ['Vivir es fácil con los ojos cerrados','Vivir es fácil'],
  ['Los trabajos de Persiles y Sigismunda','Persiles y Sigismunda'],
  ['Las aventuras de Priscilla, reina del desierto','Priscilla, reina del desierto'],
  ['The Real Housewives of Salt Lake City','Real Housewives of Salt Lake City']
 ]);
 for(const q of bank){
  if(!Array.isArray(q)||typeof q[2]!=='string'||typeof q[3]!=='string')continue;
  if(!Array.isArray(q[4]))q[4]=[];
  const edit=map.get(q[2]);
  if(edit){
    const [prompt,answer,aliases]=edit;
    q[2]=prompt;
    q[3]=answer;
    if(aliases)q[4].push(...aliases);
    // La solución antigua puede referirse a otra pregunta: no copiarla a ciegas.
    updated.questions++;
  }
  if(!q[8]?.special_choice && shorter.has(q[3])){
    const original=q[3],short=shorter.get(original);
    q[3]=short;q[4].push(original);
    updated.shortAnswers++;
  }
  if(q[0]==='historia'){
    if(q[3]==='Macedonios'&&/pueblo del norte de Grecia/.test(q[2])){
      const n=q[4].length;q[4]=q[4].filter(a=>norm(a)!=='macedonia');updated.aliasesRemoved+=n-q[4].length;
    }
    if(q[3]==='Normandos'&&/casa nobiliaria normanda/.test(q[2])){
      const n=q[4].length;q[4]=q[4].filter(a=>norm(a)!=='normandia');updated.aliasesRemoved+=n-q[4].length;
    }
  }
  if(q[0]==='geo'){
   const old=q[2];
   q[2]=q[2].replace(/^¿Qué Estado (?:insular|independiente|báltico|europeo)\b/i,(s)=>s.replace('Estado','país'))
      .replace(/^¿Qué estado (insular|independiente|báltico|europeo)\b/i,(s)=>s.replace('estado','país'))
      .replace(/^¿Qué Estado aparece representado\b/,'¿Qué país aparece representado');
   if(old!==q[2])updated.country++;
  }
  if(q[0]==='cine'){
   // Evitar el genérico «actor o actriz» cuando se pregunta por una persona.
   const old=q[2];
   q[2]=q[2].replace(/^¿Qué actor o actriz interpreta a /,'¿Quién interpreta a ')
     .replace(/^¿Qué actor o actriz da vida a /,'¿Quién da vida a ');
   if(old!==q[2])updated.questions++;
  }
  q[4]=[...new Set(q[4].filter(v=>typeof v==='string'&&v.trim()&&norm(v)!==norm(q[3])))];
 }
 window.TRIVIA_GLOBAL_QUALITY_AUDIT=updated;
})();


/* EDITORIAL_PASADA_FINAL_20261104 — eliminar filtraciones de respuestas
   y aumentar tolerancia a títulos largos sin falsear el concepto. */
(function(){
 const bank=(window.GAME_BANK||[]).concat(window.TRIVIA_BONUS_QUIZ||[]);
 const normalize=v=>String(v??'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 // Formato: enunciado antiguo, nuevo, solución, alternativas válidas.
 const repairs=[
  ['¿Qué bodegón de Zurbarán presenta limones, naranjas y una rosa?',
   '¿Qué pintor barroco español realizó en 1633 un célebre bodegón de limones, naranjas y una rosa?','Francisco de Zurbarán',['Zurbarán']],
  ['¿Qué película de los hermanos Lumière muestra la llegada de un tren a una estación?',
   '¿Qué hermanos pioneros del cine rodaron la célebre llegada de un tren a una estación francesa?','Hermanos Lumière',['Lumière','Lumiere','Los Lumière']],
  ['¿Qué personaje histórico se relaciona con las reformas legislativas de Solón en Atenas?',
   '¿Qué legislador ateniense del siglo VI a. C. impulsó reformas sociales y políticas contra los abusos aristocráticos?','Solón'],
  ['¿Qué personaje histórico se relaciona con la batalla de Heraclea entre Roma y Pirro?',
   '¿Qué rey de Epiro derrotó a un ejército romano en la batalla de Heraclea (280 a. C.)?','Pirro'],
  ['¿En qué país actual tuvo lugar la unificación de China bajo los Qin?',
   '¿Qué dinastía fundó el primer imperio chino unificado en el siglo III a. C.?','Qin',['Dinastía Qin']],
  ['¿Qué personaje histórico se relaciona con el incendio de Roma en época de Nerón?',
   '¿Qué emperador romano reinaba cuando se produjo el gran incendio de Roma en el año 64?','Nerón',['Neron']],
  ['¿En qué país actual tuvo lugar el primer intento mongol de invadir Japón?',
   '¿Qué kan mongol ordenó la primera expedición de invasión de Japón en 1274?','Kublai Kan',['Kublai','Kublai Khan']],
  ['¿En qué país actual tuvo lugar la independencia de India del dominio británico?',
   '¿En qué año obtuvo la India su independencia del Imperio británico?','1947'],
  ['¿En qué país actual tuvo lugar la proclamación de la República Popular China?',
   '¿Qué dirigente comunista proclamó la República Popular China en 1949?','Mao Zedong',['Mao','Mao Tse-tung','Mao Zedong']],
  ['¿Qué padre de Áyax Telamonio participó en la primera expedición contra Troya con Heracles?',
   '¿Qué héroe fue padre del guerrero Áyax y acompañó a Heracles en una expedición contra Troya?','Telamón',['Telamon']],
  ['¿Qué hermano de Casandra posee también un don profético y se llama Héleno?',
   '¿Qué príncipe troyano, hermano de Casandra, poseía también dotes proféticas?','Héleno',['Heleno']],
  ['¿Cómo se llama la tierra de los lotófagos que hace olvidar el regreso a quienes comen su fruto?',
   '¿Qué pueblo de la Odisea ofrecía un fruto que hacía olvidar a los viajeros el deseo de regresar?','Lotófagos',['Los lotófagos']],
  ['¿En qué película interpreta Cillian Murphy a J. Robert Oppenheimer?',
   '¿Qué actor interpreta al físico J. Robert Oppenheimer en la película biográfica de Christopher Nolan (2023)?','Cillian Murphy',['Murphy']],
  ['¿En qué película interpreta Kirsten Dunst a María Antonieta, en su versión de 2006?',
   '¿Qué actriz interpreta a María Antonieta en la película de Sofia Coppola de 2006?','Kirsten Dunst',['Dunst']],
  ['¿En qué película interpreta Sandra Escacena a Verónica, en su versión de 2017?',
   '¿Qué actriz protagoniza la película española de terror «Verónica» (2017), de Paco Plaza?','Sandra Escacena',['Escacena']],
  ['¿En qué película se ve a Keanu Reeves interpretando a John Constantine, en su versión de 2005?',
   '¿Qué actor encarnó al exorcista John Constantine en la adaptación cinematográfica de 2005?','Keanu Reeves',['Reeves']],
  ['¿En qué película se ve a Joseph Gordon-Levitt interpretando a Edward Snowden?',
   '¿Qué actor interpreta a Edward Snowden en el drama biográfico de Oliver Stone (2016)?','Joseph Gordon-Levitt',['Gordon-Levitt','Gordon Levitt']],
  ['¿En qué película se ve a Keira Knightley interpretando a Anna Karenina, en su versión de 2012?',
   '¿Qué actriz interpretó a Anna Karenina en la adaptación cinematográfica estrenada en 2012?','Keira Knightley',['Knightley']],
  ['¿En qué película se ve a Jennifer Lawrence interpretando a la madre?',
   '¿Qué actriz protagoniza el thriller psicológico «¡Madre!» (2017), de Darren Aronofsky?','Jennifer Lawrence',['Lawrence']],
  ['¿En qué película se ve a Denzel Washington interpretando a Malcolm X, en su versión de 1992?',
   '¿Qué actor encarna a Malcolm X en la película biográfica de Spike Lee (1992)?','Denzel Washington',['Washington']],
  ['¿En qué película se ve a Charlton Heston interpretando a Judá Ben-Hur, en su versión de 1959?',
   '¿Qué actor protagoniza «Ben-Hur» (1959) interpretando a Judá Ben-Hur?','Charlton Heston',['Heston']],
  ['¿En qué película se ve a Meryl Streep interpretando a Karen Silkwood?',
   '¿Qué actriz protagoniza «Silkwood» (1983), drama inspirado en una activista sindical estadounidense?','Meryl Streep',['Streep']],
  ['¿Qué película estrenada en 2023 enfrenta el mundo de las muñecas Barbieland con las convenciones de la sociedad real?',
   '¿Qué drama de Wim Wenders (2023) retrata la vida cotidiana de un limpiador de baños públicos en Tokio?','Días perfectos',['Perfect Days']],
  ['¿Qué película estrenada en 2023 cuenta el matrimonio de Elvis Presley desde la perspectiva de Priscilla?',
   '¿Qué actriz interpreta a Priscilla Presley en la película de Sofia Coppola de 2023?','Cailee Spaeny',['Spaeny']],
  ['¿Qué película muestra a dos mujeres que se reencuentran tras emigrar una de ellas de Corea a Estados Unidos?',
   '¿Qué película de 2023 narra el reencuentro en Nueva York de una mujer coreana emigrada y un amigo de la infancia?','Vidas pasadas',['Past Lives']],
  ['¿Qué acontecimiento histórico relacionado con Hammurabi se produjo hacia 1750 a. C.?',
   '¿Qué cuerpo legal babilónico se recopiló hacia 1750 a. C. y se conserva en una famosa estela?','Código de Hammurabi',['Código de Hamurabi']],
  ['¿Qué acontecimiento histórico relacionado con Caracalla se produjo en 212?',
   '¿Qué edicto del año 212 concedió la ciudadanía romana a casi todos los habitantes libres del Imperio?','Constitutio Antoniniana',['Edicto de Caracalla']],
  ['¿Qué movimiento liderado por Gandhi promovió la independencia india mediante la desobediencia civil?',
   '¿Qué concepto de Gandhi designa la resistencia no violenta basada en la fuerza de la verdad?','Satyagraha',['Satia graha','Satya graha']]
 ];
 const repairsMap=new Map(repairs.map(([key,...v])=>[key,v]));
 const shorter=new Map([
  ['¿Sueñan los androides con ovejas eléctricas?','Sueñan los androides'],
  ['Las venas abiertas de América Latina','Las venas abiertas'],
  ['La cama construida alrededor de un olivo','Lecho de olivo'],
  ['Mujeres al borde de un ataque de nervios','Mujeres al borde'],
  ['Los Tenenbaums. Una familia de genios','Los Tenenbaums'],
  ['Millennium: Los hombres que no amaban a las mujeres','Millennium'],
  ['La Virgen, el Niño Jesús y santa Ana','Santa Ana, la Virgen y el Niño'],
  ['Descendimiento de la capilla Capponi','Descendimiento de Pontormo'],
  ['Marquesina histórica de la estación de Atocha','Marquesina de Atocha'],
  ['Leonor de Toledo con su hijo Giovanni','Leonor de Toledo'],
  ['Efectos del Buen Gobierno en la ciudad','Efectos del Buen Gobierno'],
  ['La última cena de San Giorgio Maggiore','Última cena de Tintoretto'],
  ['Psique reanimada por el beso del Amor','Psique reanimada por el amor'],
  ['Formas únicas de continuidad en el espacio','Formas únicas de continuidad'],
  ['Pantocrátor de San Clemente de Taüll','Pantocrátor de Taüll'],
  ['Sala Labrouste de la Biblioteca Nacional de Francia','Sala Labrouste'],
  ['Magdalena penitente de Pedro de Mena','Magdalena penitente'],
  ['Puerta sur del Baptisterio de Florencia','Puerta sur del Baptisterio'],
  ['Edificio original del Museo del Prado','Museo del Prado'],
  ['Puerta de la Justicia de la Alhambra','Puerta de la Justicia'],
  ['Capilla de Notre-Dame du Haut de Ronchamp','Capilla de Ronchamp'],
  ['La última cena de Santa Maria delle Grazie','Última cena de Leonardo']
 ]);
 const recorded={rewritten:0,abbreviated:0};
 for(const q of bank){
  if(!Array.isArray(q)||typeof q[2]!=='string'||typeof q[3]!=='string'||q[8]?.special_choice)continue;
  if(!Array.isArray(q[4]))q[4]=[];
  const fix=repairsMap.get(q[2]);
  if(fix){
    q[2]=fix[0];q[3]=fix[1];q[4]=fix[2]||[];
    recorded.rewritten++;
  }else if(shorter.has(q[3])){
    const original=q[3];
    q[3]=shorter.get(original);
    q[4].push(original);
    recorded.abbreviated++;
  }
  q[4]=[...new Set(q[4].filter(a=>typeof a==='string'&&normalize(a)!==normalize(q[3])))];
 }
 window.TRIVIA_FINAL_EDITORIAL_AUDIT=recorded;
})();


/* EDITORIAL_ULTIMO_FILTRO_20261104:
   nueve respuestas restantes de más de 35 caracteres y alias Kafka. */
(function(){
 const rows=(window.GAME_BANK||[]).concat(window.TRIVIA_BONUS_QUIZ||[]);
 const replacements=new Map([
  ['Redacción de las Doce Tablas romanas','Ley de las Doce Tablas'],
  ['Quema de libros ordenada por los Qin','Quema de libros'],
  ['Fracaso del asedio de Constantinopla','Fin del asedio de Constantinopla'],
  ['Inicio de la Guerra de los Cien Años','Guerra de los Cien Años'],
  ['Final de la primera circunnavegación','Primera vuelta al mundo'],
  ['Saqueo de Roma por tropas imperiales','Saco de Roma'],
  ['Declaración Universal de Derechos Humanos','Declaración Universal']
 ]);
 let shorter=0,phrases=0,aliases=0;
 for(const q of rows){
  if(!Array.isArray(q)||typeof q[2]!=='string'||typeof q[3]!=='string'||q[8]?.special_choice)continue;
  if(!Array.isArray(q[4]))q[4]=[];
  const old=q[3];
  if(replacements.has(old)){q[3]=replacements.get(old);q[4].push(old);shorter++}
  if(q[2]==='¿Qué obra corresponde a esta descripción: una escultura policromada de un Cristo muerto con fuerte realismo anatómico?'){
   q[2]='¿Qué escultor barroco castellano realizó célebres Cristos yacentes de madera policromada y gran realismo?';
   q[3]='Gregorio Fernández';q[4]=['Gregorio Fernandez','Fernández'];phrases++;
  }
  if(q[2]==='¿Qué obra encaja con la descripción «una cúpula decorada con el milagro de un santo ante un gentío popular»?'){
   q[2]='¿Qué pintor español decoró la cúpula de la ermita madrileña de San Antonio de la Florida?';
   q[3]='Francisco de Goya';q[4]=['Goya'];phrases++;
  }
  if(/(?:gregor|gregorio)\s+samsa/i.test(q[2]) && /^(?:un )?insecto(?: monstruoso)?$/i.test(q[3])){
    for(const alt of ['Cucaracha','Escarabajo','Bicho','Un insecto','Un escarabajo','Una cucaracha']){
      if(!q[4].some(x=>x.toLowerCase()===alt.toLowerCase())){q[4].push(alt);aliases++}
    }
  }
 }
 window.TRIVIA_LAST_QUALITY_AUDIT={shorter,phrases,aliases};
})();


/* Agrupación semántica entre partidas y modos: una misma obra/película
   no se repite por tener preguntas redactadas de forma distinta. */
window.TRIVIA_QUESTION_TOPIC=function triviaQuestionTopic(q){
 if(!Array.isArray(q)||!q[2])return '';
 const normalize=x=>String(x??'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const c=q[0],prompt=normalize(q[2]),answer=normalize(q[3]);
 const title=q[2].match(/«([^»]+)»/);
 if(c==='cine'){
  if(/\bnader y simin\b|\buna separacion\b/.test(prompt+' '+answer))return 'cine:pelicula:nader-simin';
  if(title&&normalize(title[1]).length>=5)return 'cine:pelicula:'+normalize(title[1]);
  if(/^(?:que|cual|en que) (?:pelicula|filme|cinta|largometraje)/.test(prompt)
    && answer.length>=5&&!/^\d+$/.test(answer))return 'cine:pelicula:'+answer;
 }
 if(c==='arte'){
  if(title&&normalize(title[1]).length>=6)return 'arte:obra:'+normalize(title[1]);
  if(q[7]==='obra'&&answer.length>=8)return 'arte:obra:'+answer;
  if(q[8]?.wiki && answer.length>=6)return 'arte:obra:'+answer;
 }
 if(c==='lit'){
  if(title&&normalize(title[1]).length>=6)return 'lit:obra:'+normalize(title[1]);
  if(/^(?:que|cual|en que) (?:novela|obra literaria|libro|poema)/.test(prompt)&&answer.length>=8)return 'lit:obra:'+answer;
 }
 if(c==='mix'){
  if(title&&normalize(title[1]).length>=6)return 'mix:referencia:'+normalize(title[1]);
  if(/musica.interprete|pop.ampliacion|albumes/.test(String(q[6]||'')+' '+String(q[7]||''))&&answer.length>=5&&!/^\d+$/.test(answer))
    return 'mix:artista:'+answer;
 }
 return '';
};

const BANK = (window.GAME_BANK || []).concat(window.TRIVIA_BONUS_QUIZ || []);
/* Tolerancia editorial: corregir preguntas ambiguas y aceptar equivalencias. */
(function revisarConceptosAmbiguos(){
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 let revisadas=0;
 for(const q of BANK){
  if(!Array.isArray(q))continue;
  const t=norm(q[2]),a=norm(q[3]);
  if(t.includes('participacion electoral')&&/significa|define|entiende|consiste|concepto/.test(t)){
   q[2]='En unas elecciones, ¿cómo se denomina el porcentaje de personas inscritas en el censo que acuden a votar?';
   q[3]='Participación electoral';
   q[4]=['Tasa de participación','Participación','Índice de participación electoral','Porcentaje de participación electoral'];
   q[1]='media';revisadas++;
  }
  if((t.includes('conjunto de casas agrupadas')||t.includes('viviendas agrupadas en un nucleo'))&&/poblamiento concentrado|habitat concentrado/.test(a)){
   q[2]='¿Qué tipo de poblamiento presenta las viviendas agrupadas en un único núcleo, en lugar de dispersas por el territorio?';
   q[3]='Poblamiento concentrado';
   q[4]=[...new Set([...(Array.isArray(q[4])?q[4]:[]),'Hábitat concentrado','Hábitat agrupado','Poblamiento agrupado','Núcleo concentrado'])];
   revisadas++;
  }
 }
 window.TRIVIA_CONCEPTOS_REVISADOS=revisadas;
})();

/* CLARIDAD_DE_ENUNCIADOS_2026_11
 * Corrige el banco que comparten los modos de juego, sin alterar respuestas ni puntajes.
 * En especial, evita confundir Estado con país, admite países constituyentes
 * del Reino Unido cuando corresponda y contextualiza referencias poco conocidas.
 */
(function mejorarEnunciadosDelBanco() {
 const norm = v => String(v ?? '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
 const countryAnswers = new Set([
  'reino unido','francia','alemania','italia','espana','portugal','paises bajos',
  'belgica','suiza','austria','irlanda','grecia','polonia','noruega','suecia',
  'dinamarca','finlandia','islandia','rusia','ucrania','turquia','canada',
  'estados unidos','mexico','brasil','argentina','chile','colombia','peru',
  'japon','china','india','australia','nueva zelanda','egipto','marruecos'
 ]);
 const ukCities = [
  ['newcastle upon tyne', 'Inglaterra'],
  ['cambridge', 'Inglaterra'], ['oxford', 'Inglaterra'],
  ['manchester', 'Inglaterra'], ['liverpool', 'Inglaterra'],
  ['bristol', 'Inglaterra'], ['durham', 'Inglaterra'],
  ['york', 'Inglaterra'], ['londres', 'Inglaterra'],
  ['london', 'Inglaterra'], ['glasgow', 'Escocia'],
  ['edimburgo', 'Escocia'], ['edinburgh', 'Escocia'],
  ['cardiff', 'Gales'], ['belfast', 'Irlanda del Norte']
 ];
 const yearByFilm = new Map();
 function registerYear(title, year) {
  if(!title || !year)return;
  const key = norm(title);
  if(!key)return;
  if(!yearByFilm.has(key))yearByFilm.set(key, String(year));
  else if(yearByFilm.get(key)!==String(year))yearByFilm.set(key, null);
 }
 for(const q of BANK) {
  if(!Array.isArray(q))continue;
  const prompt=String(q[2] ?? ''), answer=String(q[3] ?? '');
  if(q[0]==='geo' && /(?:en qué país|a qué país|en cuál país)/i.test(prompt))countryAnswers.add(norm(answer));
  if(q[0]!=='cine')continue;
  const title=prompt.match(/«([^»]+)»/);
  if(title && /^\d{4}$/.test(answer) && /(?:qué año|año se estrenó|año fue estrenada)/i.test(prompt))registerYear(title[1], answer);
  const filmYear=prompt.match(/¿Qué película de ((?:19|20)\d{2})\b/i);
  if(filmYear)registerYear(answer, filmYear[1]);
 }
 const artPeriod = {
  'Grecia':'obra de la Grecia antigua',
  'Roma':'obra de la Roma antigua',
  'Bizancio':'obra del arte bizantino',
  'Al-Ándalus':'obra del arte andalusí',
  'Románico':'obra del románico (siglos XI-XII)',
  'Gótico':'obra del gótico medieval',
  'Trecento':'obra del Trecento italiano (siglo XIV)',
  'Quattrocento':'obra del Renacimiento italiano del siglo XV',
  'Cinquecento':'obra del Renacimiento italiano del siglo XVI',
  'Manierismo':'obra manierista del siglo XVI',
  'Barroco europeo':'obra del Barroco europeo',
  'Barroco español':'obra del Barroco español',
  'Siglo XVIII':'obra del siglo XVIII',
  'Goya':'obra española de finales del XVIII o comienzos del XIX',
  'Hierro y vidrio':'obra de arquitectura e ingeniería del siglo XIX',
  '1900-1950':'obra de la primera mitad del siglo XX',
  '1950-2000':'obra de la segunda mitad del siglo XX'
 };
 for(const q of BANK) {
  if(!Array.isArray(q) || typeof q[2]!=='string')continue;
  let prompt=q[2], answer=String(q[3] ?? '');
  if(q[0]==='geo') {
   // «Estado» (país soberano) no debe confundirse con estado federado.
   if(/^¿En qué Estado (?:está|se encuentra|queda|se sitúa|se ubica)\b/i.test(prompt)
      && countryAnswers.has(norm(answer))) {
    prompt=prompt.replace(/^¿En qué Estado\b/i, '¿En qué país');
   }
   // Inglaterra, Escocia, Gales e Irlanda del Norte también son países.
   if(norm(answer)==='reino unido' && /(?:país|Estado)/i.test(prompt)) {
    const np=norm(prompt);
    for(const [city, constituent] of ukCities) {
     if(new RegExp('(?:^| )'+city+'(?: |$)').test(np)) {
      if(!Array.isArray(q[4]))q[4]=[];
      if(!q[4].some(a=>norm(a)===norm(constituent)))q[4].push(constituent);
      break;
     }
    }
   }
  }
  if(q[0]==='cine') {
   if(/Deirdre\s+Beaub/i.test(prompt) && /Jamie Lee Curtis/i.test(answer)) {
    prompt='En «Todo a la vez en todas partes» (2022), ¿qué actriz interpreta a Deirdre Beaubeirdre, la inspectora de Hacienda que revisa las cuentas de la familia protagonista?';
   } else if(/señora O['’]Brien/i.test(prompt) && /Jessica Chastain/i.test(answer)
          && !/\(2011\)/.test(prompt)) {
    prompt='En «El árbol de la vida» (2011), ¿qué actriz interpreta a la señora O’Brien, madre de los tres hermanos y esposa del personaje de Brad Pitt?';
   } else if(/(?:interpreta|encarna|dio vida|da vida)/i.test(prompt)) {
    const match=prompt.match(/«([^»]+)»/);
    if(match && !/\((?:19|20)\d{2}\)/.test(prompt)) {
     const year=yearByFilm.get(norm(match[1]));
     if(year)prompt=prompt.replace(match[0], match[0]+' ('+year+')');
    }
   }
  }
  if(q[0]==='arte') {
   if(/Retrato de un joven con medalla/i.test(prompt) && /Botticelli/i.test(answer)
       && /(?:quién|pintó|autor|artista)/i.test(prompt)) {
    prompt='¿Quién pintó «Retrato de un joven con medalla» (h. 1475), retrato del Renacimiento florentino conservado en los Uffizi cuyo protagonista sostiene una medalla de Cosme de Médici?';
   } else if(q[7]==='autor' && /^arte:ampliación /i.test(String(q[6] ?? ''))
       && /«[^»]+»\?$/.test(prompt) && !/siglo|renacim|barroco|románic|gótic/i.test(prompt)) {
    const period=String(q[6]).replace(/^arte:ampliación /i, '');
    const hint=artPeriod[period];
    if(hint)prompt=prompt.replace(/»\?$/, '», '+hint+'?');
   }
  }
  q[2]=prompt;
 }
})();


/* REFERENCIAS_ARTISTICAS_2026_11_04
 * Aporta siglo y estilo a las preguntas originales sobre atribuciones
 * y ubicaciones de obras, reutilizando metadatos de arte_datos.js.
 * No da pistas de época en preguntas que precisamente evalúan la época.
 */
(function contextualizarObrasOriginales(){
 const entries=window.TRIVIA_ART_WORKS;
 if(!entries||typeof entries!=='object')return;
 const normalize=s=>String(s??'').normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const works=new Map();
 for(const list of Object.values(entries)){
  if(!Array.isArray(list))continue;
  for(const work of list){
   if(!Array.isArray(work)||!work[0])continue;
   const key=normalize(work[0]);
   if(!works.has(key))works.set(key,work);
  }
 }
 let count=0;
 for(const q of BANK){
  if(!Array.isArray(q)||q[0]!=='arte'||typeof q[2]!=='string')continue;
  const text=q[2],title=text.match(/«([^»]+)»/);
  if(!title || text.length>127 || /[,;] obra del |obra vinculada|siglo (?:[IVX]+|\d+)|estilo (?:rom[aá]nico|g[oó]tico|barroco|renacentista)/i.test(text))continue;
  // Contexto solo para autoría y ubicación. El resto podría revelar la solución.
  const authorship=/¿(?:qui[eé]n|quienes|qu[eé] pintor|qu[eé] artista|qu[eé] escultor|qu[eé] arquitecto)|autor(?:es)? de|pint[oó]|esculpi[oó]|diseñ[oó]/i.test(text);
  const location=/¿(?:en qu[eé] ciudad|d[oó]nde|en qu[eé] museo|en qu[eé] localidad|en qu[eé] pa[ií]s)/i.test(text);
  if(!authorship && !location)continue;
  const work=works.get(normalize(title[1]));
  if(!work)continue;
  const century=String(work[3]||'').match(/^([IVXLCDM]+)\s*(a\.\s*C\.|d\.\s*C\.)$/i);
  const style=String(work[5]||'').trim();
  let hint='';
  if(century)hint='obra del siglo '+century[1]+(/a\./i.test(century[2])?' a. C.':'');
  if(style && normalize(style)!==normalize(q[3])){
   // Etiquetas históricas, sin revelar la respuesta esperada.
   if(hint)hint+=' ('+style.toLowerCase()+')';
   else hint='obra de '+style.toLowerCase();
  }
  if(!hint || normalize(hint).includes(normalize(q[3])) && normalize(q[3]).length>9)continue;
  const rewritten=text.replace(/»\?$/,'», '+hint+'?');
  if(rewritten!==text&&rewritten.length<=170){q[2]=rewritten;count++}
 }
 window.TRIVIA_ART_CLUES_ADDED=count;
})();

const byCat = ['historia','arte','geo','cine','lit','mix'];
const names = ['Historia','Arte','Geografía','Cine','Literatura y política','Miscelánea'];
const icons = ['🏛️','🎨','🌍','🎬','📚','🎤'];
const colors = ['#ef7186','#f2bf62','#42c8be','#6a9efa','#b99aff','#67d087'];
const KEY = 'triviaSeisSoloV1';
const RECORDS_KEY='triviaSeisSoloRecords';
function soloRecords(){try{return JSON.parse(localStorage.getItem(RECORDS_KEY)||'{}')}catch{return {}}}
function saveSoloRecord(){const all=soloRecords(),mode=state.mode,prev=all[mode]||{points:0,streak:0,correct:0,plays:0,wins:0};prev.points=Math.max(prev.points,state.points);prev.streak=Math.max(prev.streak,state.bestStreak);prev.correct=Math.max(prev.correct,state.correct);prev.plays++;if(state.mode==='classic'&&state.stars===6)prev.wins++;all[mode]=prev;try{localStorage.setItem(RECORDS_KEY,JSON.stringify(all))}catch{}}
function soloMedal(key,label){state.medals??=[];if(!state.medals.includes(key)){state.medals.push(key);state.lastMessage+=' 🏅 '+label+'.';window.TRIVIA_FX?.show('crown','🏅','LOGRO DESBLOQUEADO',label)}}
const htmlEscape = v => String(v??'').replace(/[&<>"']/g, a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const root = document.createElement('section');
root.id = 'soloRoot';
root.hidden = true;
root.setAttribute('aria-label','Modo para un jugador');
document.body.appendChild(root);
const css = document.createElement('style');
css.textContent = `
#soloRoot{position:fixed;z-index:15000;inset:0;overflow:auto;background:radial-gradient(circle at 50% -10%,#263e71 0,#0a1229 55%,#070c1b 100%);color:#f5f6ff;font:inherit;padding:18px 12px 46px;overscroll-behavior:contain}
#soloRoot[hidden]{display:none!important}
#soloRoot *{box-sizing:border-box}
.solo-wrap{max-width:720px;margin:auto}
.solo-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.solo-logo{font-size:19px;font-weight:900;flex:1;letter-spacing:.4px}
.solo-small{font-size:12px;color:#9ce6e9;letter-spacing:1.5px}
.solo-back{color:#f5f6ff;background:#263553;border:1px solid #58709c;border-radius:14px;padding:11px 13px;font-weight:700;cursor:pointer}
.solo-panel{background:linear-gradient(140deg,#223253,#15213d);border:1px solid #596c94;box-shadow:0 12px 30px #0004;border-radius:24px;padding:20px;margin:12px 0}
.solo-panel h2{font-size:clamp(23px,6vw,34px);line-height:1.14;text-align:center;margin:12px 0 16px}
.solo-note{color:#b5c4e0;font-size:14px;line-height:1.5;text-align:center}
.solo-cta{border:1px solid #9d98ff;border-bottom:5px solid #34238c;background:linear-gradient(120deg,#7862ff,#5142e8);color:#fff;border-radius:19px;padding:17px;font-weight:900;font-size:17px;min-height:58px;display:block;width:100%;cursor:pointer;margin:12px auto;touch-action:manipulation}
.solo-cta:disabled,.solo-pill:disabled{opacity:.45;cursor:default}
.solo-secondary{background:#283b5f;border:1px solid #6e85b1;border-radius:14px;padding:13px;color:#fff;font-weight:750;cursor:pointer}
.solo-choices{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.solo-choice{padding:17px 10px;min-height:110px;text-align:left;border-radius:16px;border:1px solid #6a80aa;background:#172640;color:#fff;cursor:pointer}
.solo-choice b{display:block;font-size:17px;margin-bottom:7px}
.solo-choice small{color:#b8c8e4;font-size:12px;line-height:1.3}
.solo-choice.active{border:2px solid #9ce7df;box-shadow:0 0 0 2px #42d8c22e}
.solo-select{display:block;background:#0c1932;color:#fff;border:1px solid #6c80b1;border-radius:13px;padding:13px;width:100%;font-size:16px;margin:9px 0 15px}
.solo-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center}
.solo-stat{background:#10203a;border:1px solid #536e98;border-radius:15px;padding:12px 3px}
.solo-stat b{color:#ffe094;display:block;font-size:27px}
.solo-stat small{color:#9ee4e7;font-size:11px;font-weight:700}
.solo-pips{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin:15px 0 5px}
.solo-pip{background:#12233e;border-radius:12px;text-align:center;padding:8px 2px;min-width:0;border:1px solid #536786}
.solo-pip b{display:block;font-size:10px;margin-top:5px;color:#d3e5fc}
.solo-circles{display:flex;justify-content:center;gap:3px;margin-top:5px}
.solo-circles i{display:block;width:10px;height:10px;border-radius:50%;background:#344665}
.solo-circles i.on{background:var(--cc);box-shadow:0 0 7px var(--cc)}
.solo-wheel-wrap{width:min(72vw,290px);height:min(72vw,290px);position:relative;margin:12px auto 17px}
.solo-disc{width:100%;height:100%;transition:transform 1500ms cubic-bezier(.17,.78,.09,1);border-radius:50%;box-shadow:0 4px 25px #0009}
.solo-pointer{position:absolute;z-index:2;top:-16px;left:calc(50% - 14px);border-left:14px solid transparent;border-right:14px solid transparent;border-top:25px solid #fff0;border-bottom:25px solid #ffe09c;transform:rotate(180deg);filter:drop-shadow(0 2px 3px #000)}
.solo-wheel-center{position:absolute;left:33%;top:33%;width:34%;height:34%;background:#0d1630;border:5px solid #ccd9ec;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:32px;box-shadow:0 2px 13px #0007}
.solo-tag{text-align:center;font-size:13px;font-weight:800;color:#9fe5e8;letter-spacing:1.7px;margin:5px 0 13px}
.solo-question{font-size:clamp(23px,5.5vw,34px);line-height:1.25;font-weight:850;text-align:center;margin:23px 0}
.solo-field{width:100%;background:#09152d;border-radius:16px;border:1px solid #607ba7;color:white;padding:17px;font-size:19px;outline-offset:3px}
.solo-media{width:100%;max-width:480px;max-height:280px;display:block;object-fit:contain;margin:12px auto;border-radius:13px;background:#0a1020}
.solo-crop{margin:12px auto;width:min(100%,320px);aspect-ratio:1/1;overflow:hidden;border-radius:14px}
.solo-crop img{width:100%;height:100%;object-fit:cover;transform:scale(var(--z,2));transform-origin:var(--pos,center center)}
.solo-time{height:12px;border-radius:9px;background:#0a1732;overflow:hidden;border:1px solid #52618a;margin:10px 0}
.solo-time > div{height:100%;width:100%;background:#65d8ca;transition:width 250ms linear}
.solo-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0}
.solo-option{background:#24375a;color:white;border:1px solid #748bb8;border-radius:16px;min-height:74px;padding:14px 9px;font:inherit;font-weight:750;line-height:1.25;cursor:pointer}
.solo-option:disabled{display:none}
.solo-quiz-type{background:#2c3559;border:1px solid #9c91c8;border-radius:12px;padding:9px 12px;color:#ffe0a7;font-size:12px;font-weight:900;letter-spacing:.5px;margin:9px 0}
.solo-write{background:none;border:0;color:#a9dbed;text-decoration:underline;padding:12px 8px;cursor:pointer}
.solo-powers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:15px}
.solo-pill{background:#283a5c;border:1px solid #7388ae;color:#fff;border-radius:13px;padding:11px 4px;font-size:12px;cursor:pointer}
.solo-ok{border:1px solid #5eddb6;background:#173c3b;color:#8bffdb;border-radius:15px;padding:14px;text-align:center;font-size:20px;font-weight:850}
.solo-no{border:1px solid #ec8195;background:#3b233f;color:#ffabbc;border-radius:15px;padding:14px;text-align:center;font-size:20px;font-weight:850}
.solo-kicker{font-size:12px;font-weight:800;letter-spacing:1.7px;text-align:center;color:#a1e6ed}
@media(min-width:640px){#soloRoot{padding:25px}}

/* Tablero móvil actualizado */
#soloRoot{background:radial-gradient(ellipse 90% 45% at 50% -15%,#314673,transparent 87%),linear-gradient(#101a33,#080f21);padding:calc(12px + env(safe-area-inset-top)) 12px calc(26px + env(safe-area-inset-bottom))}
.solo-wrap{max-width:580px}
.solo-top{gap:7px;margin-bottom:9px}
.solo-logo{font-size:clamp(16px,4.6vw,21px);line-height:1.2}
.solo-small{font-size:10px}
.solo-back,.solo-vibrate{flex-shrink:0;min-height:42px;padding:8px 10px;border:1px solid #6785af;border-radius:12px;color:#f1f5ff;background:#213555;font-size:12px;font-weight:800}
.solo-vibrate[aria-pressed="true"]{border-color:#70e5d3;color:#a8fff2}
.solo-vibrate:disabled{opacity:.6}
.solo-panel{padding:clamp(13px,4vw,21px);border:1px solid #617ba9;border-radius:23px;box-shadow:0 14px 36px #02071488,inset 0 1px #ffffff1b}
.solo-panel h2{margin:8px auto 12px;font-size:clamp(22px,6vw,29px)}
.solo-hud{display:grid;gap:8px;margin:8px 0}
.solo-stats{gap:7px}
.solo-stat{min-height:78px;min-width:0;padding:9px 3px;border-radius:15px;background:linear-gradient(160deg,#1a2b49,#0c1b33)}
.solo-stat b{font-size:clamp(22px,7vw,30px);line-height:1.25;font-variant-numeric:tabular-nums}
.solo-stat small{letter-spacing:.5px;font-size:10px}
.solo-stat .solo-hearts{display:flex;align-items:center;justify-content:center;gap:1px;flex-wrap:wrap;font-size:clamp(20px,6vw,28px);min-height:38px;letter-spacing:-2px;color:#ff7689}
.solo-hearts .lost{color:#455270;filter:saturate(.4)}
.solo-pips{gap:5px;margin:0}
.solo-pip{border-radius:12px;padding:8px 1px 6px;background:linear-gradient(145deg,#172743,#101c33);border-color:#4a638a}
.solo-pip.complete{border-color:var(--cc);box-shadow:0 0 11px color-mix(in srgb,var(--cc) 30%,transparent)}
.solo-pip-icon{display:block;font-size:clamp(18px,5.6vw,24px);line-height:1.1}
.solo-pip b{font-size:10px;margin-top:4px}
.solo-circles{gap:3px;margin-top:6px}
.solo-circles i{width:7px;height:7px}
.solo-inventory{display:flex;justify-content:center;flex-wrap:wrap;gap:5px;font-size:11px;color:#d7e6ff}
.solo-inventory span{border:1px solid #526b96;border-radius:99px;background:#162640;padding:5px 9px;white-space:nowrap}
.solo-hud.compact .solo-stat{min-height:58px;padding:5px 3px}
.solo-hud.compact .solo-stat b{font-size:23px}
.solo-hud.compact .solo-stat .solo-hearts{font-size:20px;min-height:29px}
.solo-hud.compact .solo-pip{padding:5px 0}
.solo-hud.compact .solo-pip-icon{font-size:19px}
.solo-hud.compact .solo-circles{margin-top:3px}
.solo-game-panel{margin-top:8px;text-align:center}
/* Especiales: borde de oro luminoso y un único título discreto. */
.solo-question-panel.solo-special-panel,.solo-result-panel.solo-special-panel{
 border:2px solid transparent;
 background:radial-gradient(ellipse at 50% 0%,#664b2f74,transparent 60%) padding-box,
 linear-gradient(145deg,#243452,#14203a) padding-box,
 linear-gradient(120deg,#e2a839,#fff2b6 28%,#c28b2f 52%,#ffe5a0 78%,#d69d34) border-box;
 box-shadow:0 0 0 1px #fff1b047,0 0 26px #e8b54b70,inset 0 1px 13px #ffda7530;
}
.solo-surprise-heading{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:9px;row-gap:2px;color:#ffe49c;font-size:clamp(11px,3vw,13px);font-weight:900;letter-spacing:.6px;line-height:1.3;margin:0 0 7px}
.solo-surprise-heading span{font-size:clamp(10px,2.7vw,11px);font-weight:750;letter-spacing:.25px;color:#f6dda5}
.solo-special-panel #soloCountdown{font-size:11px;letter-spacing:.7px}
.solo-special-panel .solo-time{margin:6px 0 10px}
.solo-special-panel .solo-question{margin:13px auto 16px}
.solo-wheel-panel{background:radial-gradient(circle at 50% 33%,#293e67,#192743 65%,#141e36)}
.solo-wheel-wrap{width:clamp(185px,min(78vw,37dvh),338px);height:auto;aspect-ratio:1;position:relative;margin:10px auto 16px;isolation:isolate;filter:drop-shadow(0 10px 21px #000a)}
.solo-wheel-wrap:before{content:'';position:absolute;inset:-3%;z-index:-1;background:conic-gradient(#ef718655,#f2bf6255,#42c8be55,#6a9efa55,#b99aff55,#67d08755,#ef718655);border-radius:50%;filter:blur(12px)}
.solo-disc{width:100%;height:100%;border:4px solid #d7e4ff;border-radius:50%;transition:none;will-change:transform;box-shadow:inset 0 0 18px #0007,0 0 0 3px #334671;overflow:hidden}
.solo-wheel-icons{position:absolute;inset:0;pointer-events:none}
.solo-wheel-icon{position:absolute;transform:translate(-50%,-50%);width:17%;height:17%;display:grid;place-items:center;border:2px solid var(--cc);border-radius:50%;background:radial-gradient(circle at 35% 20%,#2c3d63,#0b172b 80%);font-size:clamp(21px,7vw,34px);box-shadow:0 3px 10px #000b,0 0 12px color-mix(in srgb,var(--cc) 44%,transparent)}
.solo-pointer{z-index:5;top:-7px;left:50%;width:0;height:0;transform:translateX(-50%);border-left:15px solid transparent;border-right:15px solid transparent;border-top:29px solid #ffe7aa;border-bottom:0;filter:drop-shadow(0 3px 3px #000a) drop-shadow(0 0 7px #ffe18f)}
.solo-wheel-center{z-index:6;left:33%;top:33%;width:34%;height:34%;border:4px solid #e4dfff;background:radial-gradient(circle at 30% 23%,#354b7e,#111d39 80%);box-shadow:0 0 0 3px #ffffff1a,0 3px 15px #000a;font-size:clamp(27px,9vw,37px)}
.solo-wheel-action{pointer-events:auto;display:flex;flex-direction:column;gap:1px;color:#fff;font-size:clamp(13px,3.7vw,18px);font-weight:900;line-height:1.05;text-align:center;text-shadow:0 1px 4px #000a;cursor:pointer;touch-action:manipulation;user-select:none;background:radial-gradient(circle at 30% 18%,#856cff,#4334af 68%,#271d61);border-color:#f5e1ff;box-shadow:0 0 0 4px #ffffff25,0 5px 20px #1d134fbf,0 0 20px #826aff80}
.solo-wheel-action span{font-size:clamp(21px,6vw,29px);line-height:1}
.solo-wheel-action:active:not(:disabled){transform:scale(.96)}
.solo-wheel-action:disabled{opacity:.76;cursor:default;font-size:clamp(11px,3vw,15px)}
.solo-spin-status{font-size:12px;font-weight:850;color:#b9cce9;min-height:18px;margin:0 0 6px}
.solo-spin-status.spinning{color:#ffe3ab}
.solo-cta{min-height:54px;margin:10px auto;padding:13px 16px;font-size:16px;border:1px solid #b4a7ff;border-bottom:4px solid #342a8a;box-shadow:0 4px 0 #302776,0 11px 24px #4b39bd40}
.solo-cta:active:not(:disabled){transform:translateY(2px);box-shadow:0 2px 0 #302776}
.solo-cta:disabled{opacity:.68}
.solo-game-panel .solo-note{font-size:12px;margin:9px 0 0}
.solo-question-panel .solo-question{font-size:clamp(20px,5.6vw,29px);line-height:1.23;margin:17px auto;text-wrap:balance;overflow-wrap:anywhere}
.solo-question-panel .solo-option{min-height:66px;padding:11px 8px;font-size:14px}
.solo-question-panel .solo-options{margin:12px 0}
.solo-question-panel .solo-pill{min-height:43px}
.solo-question-panel .solo-time{height:9px;margin:9px 0}
.solo-question-panel .solo-field{padding:13px 14px;font-size:17px}
.solo-result-panel h2{font-size:clamp(19px,5vw,26px);overflow-wrap:anywhere}
.solo-hearts.solo-hearts-many{font-size:clamp(14px,3.7vw,18px)!important;flex-wrap:nowrap;gap:0;letter-spacing:-2px;white-space:nowrap}
.solo-heal-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:7px;margin:9px auto 5px}
.solo-heal-btn{border:1px solid #72d9ab;background:linear-gradient(145deg,#205343,#173a41);color:#d2ffe9;padding:11px 14px;border-radius:13px;font-size:13px;font-weight:850;cursor:pointer;min-height:43px}
.solo-heal-btn:disabled{opacity:.43;cursor:not-allowed}
.solo-heal-progress{font-size:11px;color:#b5d5ce}
.solo-rescue-actions{margin:12px 0 7px;padding:11px 12px;border:1px solid #e4bf6e;border-radius:16px;background:linear-gradient(130deg,#3a3542,#292d47)}
.solo-rescue-actions strong{font-size:15px;color:#ffe4a9}
.solo-rescue-actions p{font-size:12px;line-height:1.4;margin:6px 0 10px;color:#e7dbbf}
.solo-rescue-btn{width:100%;min-height:48px;border:1px solid #ffdf91;border-bottom:3px solid #9e6f25;border-radius:13px;color:#30200e;background:linear-gradient(115deg,#ffdc80,#ffd18e);font-size:15px;font-weight:950;cursor:pointer}
.solo-rescue-heading{font-size:12px;letter-spacing:.6px;color:#ffe3a4;font-weight:950;margin:1px 0 8px}
.solo-choice.active{background:#24455a;border-color:#79eddd}
.solo-haptics-help{font-size:12px;text-align:center;color:#b9cce8;margin:12px auto;line-height:1.4}
.solo-haptics-help button{margin-left:5px;background:#263e62;border:1px solid #719ac7;border-radius:10px;color:#fff;padding:7px 10px;font-weight:800}
#soloRoot button:focus-visible,#soloRoot input:focus-visible,#soloRoot select:focus-visible{outline:3px solid #ffe39e;outline-offset:2px}
@media(max-width:370px){#soloRoot{padding-left:8px;padding-right:8px}.solo-panel{padding:12px}.solo-logo{font-size:15px}.solo-small{font-size:9px}.solo-back,.solo-vibrate{padding:7px 8px;font-size:11px}.solo-wheel-wrap{width:clamp(176px,min(75vw,35dvh),298px)}.solo-inventory{gap:3px}.solo-inventory span{padding:4px 6px}}
@media(max-height:640px){.solo-panel{margin:7px 0}.solo-wheel-wrap{width:clamp(160px,min(69vw,32dvh),280px);margin:5px auto 9px}.solo-game-panel h2{margin:4px 0}.solo-stat{min-height:69px}.solo-stat b{font-size:23px}.solo-inventory{font-size:10px}.solo-cta{min-height:46px;padding:10px}}
`;
css.textContent += "\n.solo-result-answers{display:grid;gap:8px;margin:14px 0 11px;text-align:left}\n.solo-answer-row{display:grid;grid-template-columns:minmax(90px,32%) minmax(0,1fr);gap:9px;align-items:center;padding:12px;border:1px solid #64769c;border-radius:14px;background:#11213c}\n.solo-answer-row .solo-answer-label{font-size:11px;letter-spacing:.5px;font-weight:900;color:#b0c5e5;text-transform:uppercase}\n.solo-answer-row .solo-answer-value{font-size:clamp(14px,4vw,17px);line-height:1.3;overflow-wrap:anywhere;color:#f4f7ff}\n.solo-answer-row.correct{border-color:#4b9e87;background:#133535}\n.solo-answer-row.correct .solo-answer-value{color:#a2ffce}\n.solo-answer-row.user-wrong{border-color:#a46483;background:#38243b}\n.solo-answer-row.user-wrong .solo-answer-value{color:#ffbbca}\n.solo-answer-row .solo-empty{font-weight:600;font-style:italic;color:#d5bed1}\n#soloRoot #soloHint{font-size:clamp(16px,4.5vw,19px)!important;line-height:1.42;font-weight:800;color:#e4f5ff;background:#173456;border:1px solid #6c98ba;border-radius:13px;padding:10px 12px;text-align:left;overflow-wrap:anywhere}\n#soloRoot .solo-crown-details{margin:8px 0 0;padding:13px;border:1px solid #d1b57e;border-radius:15px;background:#242841;color:#eaf2ff;text-align:left;font-size:13px;line-height:1.35}\n#soloRoot .solo-crown-details p{margin:8px 0;font-size:12px;color:#d1def5}\n#soloRoot .solo-crown-heading{font-size:16px;color:#ffe4ae}\n#soloRoot .solo-crown-line{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid #ffffff20;padding:7px 2px}\n#soloRoot .solo-crown-line:last-of-type{border-bottom:none;margin-bottom:10px}\n#soloRoot .solo-crown-line strong{color:#ffe2a7;white-space:nowrap}\n#soloRoot .solo-crown-details .solo-secondary{display:block;margin:10px auto 0}\n\n.solo-effect-log{display:flex;justify-content:center;flex-wrap:wrap;gap:7px;margin:13px 0 3px}\n.solo-effect-tag{display:inline-flex;align-items:center;gap:5px;padding:8px 11px;border-radius:12px;border:1px solid #7184a9;background:#172640;font-size:12px;font-weight:850;line-height:1.22;animation:solo-event-arrive .42s cubic-bezier(.15,.75,.22,1) both}\n.solo-effect-tag:nth-child(2){animation-delay:.14s}.solo-effect-tag:nth-child(3){animation-delay:.28s}\n.solo-effect-tag.shield-gain,.solo-effect-tag.life-gain{border-color:#6fe7bb;color:#9fffd6;background:#153b39}\n.solo-effect-tag.shield-use{border-color:#e9b377;color:#ffe0a5;background:#3b302b}\n.solo-effect-tag.life-loss{border-color:#f07b95;color:#ffc0c9;background:#442538}\n.solo-effect-tag.crown-gain{border-color:#f4d17b;color:#ffedae;background:#42371d}\n.solo-inventory button.solo-crown-info{border:1px solid #7d719e;border-radius:99px;background:#262342;color:#ffdf98;padding:5px 9px;font:inherit;font-size:11px;cursor:pointer}\n.solo-crown-tip{font-size:11px;color:#e7d8ae;text-align:center;line-height:1.35;margin:0 5px}\n.solo-hearts .solo-heart-just-lost{animation:solo-life-fall 1.15s ease both;display:inline-block}\n.solo-hearts .solo-heart-just-gained{animation:solo-life-return 1.25s cubic-bezier(.1,.75,.2,1) both;display:inline-block}\n.solo-stat.solo-life-loss{animation:solo-life-box-loss 1.2s ease}\n.solo-stat.solo-life-gain{animation:solo-life-box-gain 1.2s ease}\n.solo-shield-stat.solo-shield-gain{animation:solo-shield-box-gain 1.3s ease}\n.solo-shield-stat.solo-shield-use{animation:solo-shield-box-use 1.2s ease}\n@keyframes solo-event-arrive{from{opacity:0;transform:translateY(10px) scale(.95)}to{opacity:1;transform:none}}\n@keyframes solo-life-fall{0%{transform:scale(1);color:#ff6c85;opacity:1}33%{transform:scale(1.5) rotate(-15deg);color:#ff3268;opacity:1}100%{transform:translateY(12px) scale(.75) rotate(18deg);opacity:.58}}\n@keyframes solo-life-return{0%{transform:translateY(18px) scale(.3);opacity:.2;color:#d45365}40%{transform:translateY(-6px) scale(1.45);opacity:1;color:#fff1ef}100%{transform:none;opacity:1;color:#ff7689}}\n@keyframes solo-life-box-loss{0%,100%{border-color:#536e98}25%,65%{border-color:#ff637b;box-shadow:0 0 23px #f04e7473}}\n@keyframes solo-life-box-gain{0%,100%{border-color:#536e98}25%,65%{border-color:#7df3bb;box-shadow:0 0 23px #53e39c92}}\n@keyframes solo-shield-box-gain{0%,100%{box-shadow:none}30%,65%{box-shadow:0 0 17px #63dceaad;transform:scale(1.12)}}\n@keyframes solo-shield-box-use{0%,100%{box-shadow:none;opacity:1}30%{box-shadow:0 0 18px #f4ab608a;transform:scale(.91);opacity:.65}}\n@media(prefers-reduced-motion:reduce){.solo-effect-tag,.solo-hearts .solo-heart-just-lost,.solo-hearts .solo-heart-just-gained,.solo-stat.solo-life-loss,.solo-stat.solo-life-gain,.solo-shield-stat.solo-shield-gain,.solo-shield-stat.solo-shield-use{animation:none!important}}\n";
css.textContent += "\n/* Modo individual: una pantalla fija, sin scroll ni saltos entre pregunta y resultado. */\n#soloRoot.solo-live{\n inset:var(--solo-view-top,0px) 0 auto 0;\n height:var(--solo-view-height,100dvh);\n min-height:0;overflow:hidden!important;\n padding:max(5px,env(safe-area-inset-top)) 8px max(6px,env(safe-area-inset-bottom))!important;\n overscroll-behavior:none;\n}\n#soloRoot.solo-live .solo-wrap{\n width:100%;max-width:580px;height:100%;min-height:0;\n display:grid;grid-template-rows:38px 94px minmax(0,1fr);\n gap:0;align-items:stretch;overflow:hidden;\n}\n#soloRoot.solo-live .solo-top{\n grid-row:1;height:36px;min-height:0;margin:0;gap:6px;\n align-items:center;\n}\n#soloRoot.solo-live .solo-logo{font-size:clamp(13px,3.7vw,17px);white-space:nowrap;letter-spacing:0}\n#soloRoot.solo-live .solo-small{display:none}\n#soloRoot.solo-live .solo-back,#soloRoot.solo-live .solo-vibrate{\n min-height:32px;padding:6px 9px;font-size:11px;border-radius:10px;\n}\n#soloRoot.solo-live .solo-vibrate span{display:none}\n#soloRoot.solo-live .solo-hud.compact{\n grid-row:2;display:grid;grid-template-columns:minmax(0,1fr) auto;\n grid-template-rows:55px 32px;align-content:start;\n gap:3px 5px;min-height:0;height:94px;margin:0;overflow:hidden;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stats{grid-column:1/-1;grid-row:1;gap:5px}\n#soloRoot.solo-live .solo-hud.compact .solo-stat{\n min-height:0;height:54px;padding:3px 2px;border-radius:12px;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stat b{\n font-size:clamp(18px,5vw,24px);line-height:1.1;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stat small{font-size:9px}\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts{\n height:26px;min-height:26px;font-size:18px!important;align-items:center;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts-many{font-size:16px!important}\n#soloRoot.solo-live .solo-hud.compact .solo-progress{\n grid-column:1;grid-row:2;min-width:0;height:30px;\n margin:0;padding:3px 8px;border-radius:10px;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-label{font-size:10px;line-height:12px}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-label strong{font-size:11px}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-track{height:6px;margin:3px 0 0}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-foot,\n#soloRoot.solo-live .solo-hud.compact .solo-crown-tip,\n#soloRoot.solo-live .solo-hud.compact >.solo-inventory:nth-of-type(n+4){display:none}\n#soloRoot.solo-live .solo-hud.compact .solo-inventory{\n grid-column:2;grid-row:2;align-self:center;justify-content:flex-end;gap:3px;\n font-size:10px;min-width:0;max-width:49vw;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-inventory span:last-child{display:none}\n#soloRoot.solo-live .solo-hud.compact .solo-inventory span{padding:5px 7px;font-size:10px}\n#soloRoot.solo-live .solo-hud.compact .solo-crown-info{padding:4px 5px;font-size:9px}\n#soloRoot.solo-live .solo-game-panel{\n grid-row:3;height:calc(100% - 4px);min-height:0;margin:2px 0;\n padding:clamp(9px,2.3dvh,15px) clamp(10px,3vw,17px);\n border-radius:19px;overflow:hidden;\n}\n#soloRoot.solo-live .solo-question-panel{\n display:flex;flex-direction:column;justify-content:space-between;\n gap:clamp(2px,.7dvh,6px);\n}\n#soloRoot.solo-live .solo-question-panel .solo-tag,\n#soloRoot.solo-live .solo-question-panel .solo-surprise-heading{\n margin:0;font-size:clamp(10px,2.7vw,12px);line-height:1.2;\n}\n#soloRoot.solo-live .solo-question-panel #soloCountdown{\n font-size:clamp(10px,2.5vw,12px);line-height:1.2;\n}\n#soloRoot.solo-live .solo-question-panel .solo-time{\n flex:none;height:7px;margin:1px 0 2px;\n}\n#soloRoot.solo-live .solo-question-panel .solo-question{\n flex:1 1 auto;min-height:0;margin:2px auto!important;\n display:flex;align-items:center;justify-content:center;\n font-size:clamp(17px,4.7vw,25px);line-height:1.16;\n overflow-wrap:anywhere;overflow:hidden;\n}\n#soloRoot.solo-live .solo-question-panel .solo-quiz-type{\n flex:none;font-size:10px;line-height:1.15;\n margin:1px 0;padding:6px;border-radius:10px;\n}\n#soloRoot.solo-live .solo-question-panel .solo-options{\n display:grid;grid-template-columns:repeat(2,minmax(0,1fr));\n grid-template-rows:repeat(2,minmax(0,1fr));\n flex:2 1 auto;min-height:106px;max-height:185px;gap:7px;\n margin:2px 0;\n}\n#soloRoot.solo-live .solo-question-panel .solo-option{\n min-height:0;padding:6px;font-size:clamp(12px,3.4vw,15px);\n border-radius:13px;overflow-wrap:anywhere;\n}\n#soloRoot.solo-live #soloAnswerForm{\n display:grid;grid-template-rows:45px 49px;gap:7px;flex:none;\n margin:2px 0 0;\n}\n#soloRoot.solo-live .solo-question-panel .solo-field{\n height:45px;min-height:0;padding:9px 12px;font-size:16px;\n border-radius:12px;\n}\n#soloRoot.solo-live .solo-game-panel .solo-cta{\n flex:none;margin:0;min-height:47px;padding:10px 12px;\n font-size:clamp(14px,3.9vw,17px);border-radius:13px;\n}\n#soloRoot.solo-live .solo-question-panel .solo-powers{\n flex:none;gap:5px;margin:2px 0 0;\n}\n#soloRoot.solo-live .solo-question-panel .solo-pill{\n min-height:36px;padding:5px 2px;font-size:clamp(10px,2.9vw,12px);\n border-radius:10px;\n}\n#soloRoot.solo-live .solo-question-panel #soloHint{\n flex:none;margin:0;padding:5px 7px!important;\n font-size:clamp(11px,3vw,14px)!important;line-height:1.18;\n}\n#soloRoot.solo-live .solo-question-panel #soloHint:empty{display:none}\n#soloRoot.solo-live #soloMedia:empty{display:none}\n#soloRoot.solo-live #soloMedia:not(:empty){\n flex:1 1 72px;min-height:0;max-height:23%;\n display:flex;justify-content:center;align-items:center;overflow:hidden;\n}\n#soloRoot.solo-live #soloMedia .solo-media{max-height:100%;max-width:100%;margin:0;object-fit:contain}\n#soloRoot.solo-live #soloMedia .solo-crop{width:min(40vw,140px);max-height:100%;margin:0}\n#soloRoot.solo-live .solo-result-panel{\n display:flex;flex-direction:column;gap:clamp(3px,.6dvh,6px);\n justify-content:space-between;min-height:0;\n}\n#soloRoot.solo-live .solo-result-panel .solo-kicker{\n flex:none;font-size:10px;line-height:1.1;letter-spacing:.6px;\n}\n#soloRoot.solo-live .solo-result-panel h2{\n font-size:clamp(16px,4.6vw,23px);line-height:1.14;\n flex:1 1 auto;min-height:0;display:flex;\n align-items:center;justify-content:center;\n margin:0;overflow:hidden;\n}\n#soloRoot.solo-live .solo-result-panel .solo-ok,\n#soloRoot.solo-live .solo-result-panel .solo-no{\n flex:none;padding:6px;font-size:18px;min-height:36px;border-radius:11px;\n}\n#soloRoot.solo-live .solo-result-panel .solo-result-answers{\n flex:none;display:grid;gap:5px;margin:0;\n}\n#soloRoot.solo-live .solo-result-panel .solo-answer-row{\n grid-template-columns:minmax(77px,29%) minmax(0,1fr);\n gap:5px;padding:7px 9px;min-height:40px;border-radius:10px;\n}\n#soloRoot.solo-live .solo-result-panel .solo-answer-label{font-size:9px}\n#soloRoot.solo-live .solo-result-panel .solo-answer-value{font-size:clamp(12px,3.6vw,16px)}\n#soloRoot.solo-live .solo-result-panel .solo-effect-log{\n flex:none;margin:1px 0;gap:4px;\n}\n#soloRoot.solo-live .solo-result-panel .solo-effect-tag{padding:5px 7px;font-size:10px}\n#soloRoot.solo-live .solo-result-panel .solo-note{\n flex:none;margin:0;font-size:clamp(10px,2.8vw,12px);line-height:1.2;\n}\n#soloRoot.solo-live .solo-result-panel .solo-heal-actions{\n flex:none;margin:0;gap:4px;\n}\n#soloRoot.solo-live .solo-result-panel .solo-heal-btn{\n min-height:35px;padding:7px 11px;font-size:11px;\n}\n#soloRoot.solo-live .solo-result-panel .solo-heal-progress{display:none}\n#soloRoot.solo-live .solo-result-panel .solo-rescue-actions{\n margin:0;padding:5px 8px;\n}\n#soloRoot.solo-live .solo-result-panel .solo-rescue-actions p{\n margin:2px 0 5px;font-size:10px;line-height:1.15;\n}\n#soloRoot.solo-live .solo-result-panel .solo-rescue-btn{\n min-height:35px;font-size:12px;\n}\n#soloRoot.solo-live .solo-wheel-panel{\n display:flex;flex-direction:column;align-items:center;\n justify-content:space-evenly;gap:5px;\n}\n#soloRoot.solo-live .solo-wheel-panel h2{font-size:20px;margin:1px}\n#soloRoot.solo-live .solo-wheel-wrap{\n width:min(66vw,35dvh,255px);height:auto;flex:0 1 auto;\n max-height:56%;margin:2px auto 8px;\n}\n#soloRoot.solo-live .solo-wheel-panel .solo-note{font-size:10px;line-height:1.15;margin:0}\n#soloRoot.solo-live .solo-wheel-panel .solo-heal-actions{margin:0}\n#soloRoot.solo-live .solo-wheel-panel .solo-heal-progress{display:none}\n#soloRoot.solo-live .solo-wheel-panel .solo-heal-btn{min-height:35px}\n#soloRoot.solo-live .solo-wheel-panel .solo-spin-status{min-height:12px;margin:0}\n#soloRoot.solo-live .solo-wheel-panel .solo-kicker{font-size:10px}\n#soloRoot.solo-live.solo-tight .solo-wrap{grid-template-rows:32px 84px minmax(0,1fr)}\n#soloRoot.solo-live.solo-tight .solo-top{height:30px}\n#soloRoot.solo-live.solo-tight .solo-back,\n#soloRoot.solo-live.solo-tight .solo-vibrate{min-height:29px;padding:4px 7px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact{height:84px;grid-template-rows:48px 29px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-stat{height:47px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-progress{height:28px}\n#soloRoot.solo-live.solo-tight .solo-question-panel{padding:8px 10px}\n#soloRoot.solo-live.solo-tight .solo-question-panel .solo-question{font-size:clamp(16px,4.5vw,22px)}\n#soloRoot.solo-live.solo-tight .solo-question-panel .solo-options{min-height:90px}\n#soloRoot.solo-live.solo-tight .solo-result-panel{padding:8px 10px}\n#soloRoot.solo-live.solo-tight .solo-result-panel h2{font-size:clamp(15px,4.2vw,21px)}\n#soloRoot.solo-live.solo-tight .solo-result-panel .solo-ok,\n#soloRoot.solo-live.solo-tight .solo-result-panel .solo-no{min-height:30px;padding:4px}\n#soloRoot.solo-live.solo-tight .solo-result-panel .solo-answer-row{min-height:34px;padding:5px}\n#soloRoot.solo-live.solo-keyboard .solo-wrap{\n grid-template-rows:0 0 minmax(0,1fr);\n}\n#soloRoot.solo-live.solo-keyboard .solo-top,\n#soloRoot.solo-live.solo-keyboard .solo-hud{display:none}\n#soloRoot.solo-live.solo-keyboard .solo-game-panel{\n margin:0;height:100%;padding:8px 10px;\n}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-tag,\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-surprise-heading,\n#soloRoot.solo-live.solo-keyboard .solo-question-panel #soloCountdown,\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-quiz-type{display:none}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-question{\n font-size:clamp(15px,4vw,20px);line-height:1.12;\n}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel #soloAnswerForm{\n grid-template-rows:39px 42px;gap:5px;\n}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-field{height:39px}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-cta{min-height:42px}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-pill{min-height:31px}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-powers{margin:0}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel #soloHint{font-size:11px!important}\n";
css.textContent += "\n#soloRoot.solo-live #soloCrownDetails{\n position:fixed;z-index:25;top:50%;left:50%;transform:translate(-50%,-50%);\n width:min(94vw,430px);max-height:min(82dvh,620px);overflow:auto;\n padding:15px;border:2px solid #ffe2a0;\n box-shadow:0 12px 90px #000d,0 0 45px #eaba5488;\n}\n#soloRoot.solo-live .solo-result-panel.solo-cramped,\n#soloRoot.solo-live .solo-question-panel.solo-cramped{gap:1px;padding:6px 8px}\n#soloRoot.solo-live .solo-result-panel.solo-cramped .solo-answer-row{\n min-height:29px;padding:3px 5px\n}\n#soloRoot.solo-live .solo-result-panel.solo-cramped .solo-no,\n#soloRoot.solo-live .solo-result-panel.solo-cramped .solo-ok{\n min-height:27px;padding:3px;font-size:16px\n}\n#soloRoot.solo-live .solo-result-panel.solo-cramped .solo-effect-tag{padding:3px 5px}\n#soloRoot.solo-live .solo-result-panel.solo-cramped .solo-note{font-size:10px}\n#soloRoot.solo-live .solo-result-panel.solo-cramped .solo-cta{min-height:39px;padding:7px}\n#soloRoot.solo-live .solo-question-panel.solo-cramped .solo-options{min-height:80px;gap:4px}\n#soloRoot.solo-live .solo-question-panel.solo-cramped .solo-pill{min-height:29px;padding:3px}\n#soloRoot.solo-live .solo-question-panel.solo-cramped #soloAnswerForm{\n grid-template-rows:39px 42px;gap:4px\n}\n";
css.textContent += "\n/* El marco dorado pertenece únicamente a preguntas especiales. Dificultad alta: violeta. */\n.solo-question-panel.solo-hard-panel,.solo-result-panel.solo-hard-panel{\n border:2px solid transparent;\n background:linear-gradient(145deg,#253455,#15213e) padding-box,\n linear-gradient(120deg,#716af2,#b0b8ff 32%,#615be2 64%,#7de6f0) border-box;\n box-shadow:0 0 18px #7f7cf04d,inset 0 1px 12px #9699e61a;\n}\n.solo-question-panel.solo-hard-panel .solo-tag{color:#c5beff!important}\n.solo-question-panel.solo-rescue-panel{border:2px solid #65d5c2;box-shadow:0 0 16px #65d5c244}\n/* Corazones grandes y separados en rejilla, sin amontonarse. */\n#soloRoot .solo-stat .solo-hearts{\n display:grid;grid-template-columns:repeat(3,23px);grid-auto-rows:23px;\n justify-content:center;align-content:center;justify-items:center;\n gap:2px 6px;min-height:50px;height:50px;\n letter-spacing:0;line-height:1;font-size:26px!important;\n}\n#soloRoot .solo-stat .solo-hearts.solo-hearts-few{grid-template-columns:repeat(2,23px)}\n#soloRoot .solo-stat .solo-hearts span{\n display:flex;align-items:center;justify-content:center;\n height:23px;width:23px;line-height:1;font-size:26px;\n text-shadow:0 1px 3px #0009,0 0 6px #ef597733;\n}\n#soloRoot .solo-stat .solo-hearts .lost{text-shadow:none;opacity:.7}\n#soloRoot.solo-live .solo-hud.compact{grid-template-rows:66px 25px;height:94px}\n#soloRoot.solo-live .solo-hud.compact .solo-stat{height:65px;min-height:65px}\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts,\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts-many{\n display:grid;min-height:48px;height:48px;\n font-size:26px!important;gap:2px 6px;letter-spacing:0;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts span{font-size:26px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact{grid-template-rows:59px 24px;height:84px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-stat{height:58px;min-height:58px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-stat .solo-hearts{\n min-height:42px;height:42px;grid-auto-rows:20px;gap:1px 6px;\n}\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-stat .solo-hearts span{\n font-size:23px;height:20px;width:23px;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stat small{line-height:10px}\n#soloRoot.solo-live .solo-question-panel .solo-pill[data-solo=\"swap\"]{\n white-space:normal;line-height:1.2;\n}\n@media(max-width:350px){\n #soloRoot .solo-stat .solo-hearts{grid-template-columns:repeat(3,21px);gap:2px 4px}\n #soloRoot .solo-stat .solo-hearts.solo-hearts-few{grid-template-columns:repeat(2,21px)}\n #soloRoot .solo-stat .solo-hearts span{font-size:23px;width:21px}\n}\n";
css.textContent += "\n/* Ajuste de la pantalla de ruleta: cabecera íntegra y rueda cerca del título. */\n#soloRoot.solo-live{padding:6px 8px max(8px,env(safe-area-inset-bottom))!important}\n#soloRoot.solo-live .solo-wrap{grid-template-rows:40px 105px minmax(0,1fr);gap:0}\n#soloRoot.solo-live .solo-top{height:37px;align-items:center;margin:0;gap:6px}\n#soloRoot.solo-live .solo-logo{flex:1;min-width:0;font-size:clamp(15px,4.4vw,20px);letter-spacing:0;white-space:nowrap}\n#soloRoot.solo-live .solo-back,#soloRoot.solo-live .solo-vibrate{height:34px;min-height:34px;font-size:12px;padding:5px 9px;border-radius:10px}\n#soloRoot.solo-live .solo-hud.compact{\n height:105px;grid-template-columns:minmax(0,1fr) auto;\n grid-template-rows:64px 35px;gap:3px 6px;align-content:start;overflow:visible\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stats{grid-row:1;grid-column:1/-1;gap:6px;min-width:0}\n#soloRoot.solo-live .solo-hud.compact .solo-stat{\n height:63px;min-height:0;min-width:0;padding:5px 3px 4px;border-radius:13px;\n display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow:hidden\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stat b:not(.solo-hearts){\n height:31px;line-height:31px;font-size:clamp(22px,6.5vw,29px);font-weight:900;white-space:nowrap\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stat small{display:block;line-height:12px;font-size:10px;letter-spacing:.4px;margin:0}\n#soloRoot .solo-stat .solo-hearts,#soloRoot .solo-stat .solo-hearts.solo-hearts-many,\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts,\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts-many{\n --heart-size:18px;display:flex!important;flex-flow:row nowrap!important;\n align-items:center;justify-content:center;flex-wrap:nowrap!important;\n height:31px!important;min-height:0!important;width:100%;gap:2px!important;\n font-size:initial!important;line-height:1;letter-spacing:0!important\n}\n#soloRoot .solo-stat .solo-hearts.solo-hearts-five{--heart-size:17px}\n#soloRoot .solo-stat .solo-hearts.solo-hearts-six{--heart-size:15px}\n#soloRoot .solo-stat .solo-hearts .solo-heart,\n#soloRoot.solo-live .solo-hud.compact .solo-stat .solo-hearts .solo-heart{\n flex:0 0 var(--heart-size);display:flex;align-items:center;justify-content:center;\n width:var(--heart-size);height:var(--heart-size);margin:0;padding:0;\n color:#ff7088;background:none;text-shadow:none;line-height:1\n}\n#soloRoot .solo-stat .solo-hearts .solo-heart svg{\n display:block;width:100%;height:100%;fill:currentColor;stroke:#ffb0c4;\n stroke-width:.5;filter:drop-shadow(0 0 2px #fc567a4d)\n}\n#soloRoot .solo-stat .solo-hearts .solo-heart.lost{color:#42516e;opacity:.75;filter:none}\n#soloRoot .solo-stat .solo-hearts .solo-heart.lost svg{stroke:#62718a;filter:none}\n#soloRoot.solo-live .solo-hud.compact .solo-progress{\n grid-row:2;grid-column:1;height:34px;min-height:0;margin:0;\n padding:3px 8px 4px;border-radius:10px;overflow:hidden\n}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-label{font-size:11px;line-height:13px;letter-spacing:.4px}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-label strong{font-size:12px}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-track{height:7px;margin:4px 0 0}\n#soloRoot.solo-live .solo-hud.compact .solo-inventory{\n grid-row:2;grid-column:2;min-width:0;max-width:45vw;height:34px;\n align-items:center;align-self:start;justify-content:flex-end;\n flex-wrap:nowrap;gap:3px\n}\n#soloRoot.solo-live .solo-hud.compact .solo-inventory span{\n display:block;padding:6px 8px;font-size:11px;line-height:17px\n}\n#soloRoot.solo-live .solo-hud.compact .solo-inventory span:last-child{display:none}\n#soloRoot.solo-live .solo-hud.compact .solo-progress-foot{display:none}\n#soloRoot.solo-live .solo-wheel-panel{\n display:flex;flex-direction:column;align-items:center;\n justify-content:flex-start!important;gap:0!important;overflow:hidden;\n padding:clamp(11px,2dvh,17px) 12px 10px!important\n}\n#soloRoot.solo-live .solo-wheel-panel .solo-kicker{\n font-size:clamp(12px,3vw,14px);line-height:1.2;letter-spacing:1px;\n font-weight:900;margin:0 0 5px\n}\n#soloRoot.solo-live .solo-wheel-panel h2{\n font-size:clamp(27px,7.4vw,36px)!important;line-height:1.1;\n margin:0 0 8px!important;font-weight:900\n}\n#soloRoot.solo-live .solo-wheel-wrap{\n --wheel-size:min(81vw,43dvh,312px);flex:0 0 auto!important;\n width:var(--wheel-size)!important;height:var(--wheel-size)!important;\n max-height:none!important;aspect-ratio:1;\n margin:4px auto 12px!important;filter:drop-shadow(0 6px 15px #0009)\n}\n#soloRoot.solo-live .solo-wheel-wrap:before{filter:blur(8px)}\n#soloRoot.solo-live .solo-wheel-panel .solo-spin-status{\n font-size:clamp(13px,3.5vw,15px);line-height:1.3;\n min-height:19px;margin:0 0 10px;font-weight:750\n}\n#soloRoot.solo-live .solo-wheel-panel .solo-note{\n font-size:clamp(12px,3vw,14px)!important;line-height:1.3;\n margin:0!important;color:#d1ddf5\n}\n#soloRoot.solo-live .solo-wheel-panel .solo-heal-actions{margin:0 0 8px;gap:4px}\n#soloRoot.solo-live .solo-wheel-panel .solo-heal-btn{min-height:34px;padding:6px 10px;font-size:12px}\n#soloRoot.solo-live.solo-tight .solo-wrap{grid-template-rows:36px 97px minmax(0,1fr)}\n#soloRoot.solo-live.solo-tight .solo-top{height:33px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact{height:97px;grid-template-rows:60px 33px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-stat{height:59px;padding:4px 2px 3px}\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-progress,\n#soloRoot.solo-live.solo-tight .solo-hud.compact .solo-inventory{height:32px}\n#soloRoot.solo-live.solo-tight .solo-wheel-panel{padding:8px 10px!important}\n#soloRoot.solo-live.solo-tight .solo-wheel-wrap{\n --wheel-size:min(79vw,36dvh,280px);margin:2px auto 7px!important\n}\n#soloRoot.solo-live.solo-tight .solo-wheel-panel h2{font-size:26px!important;margin-bottom:5px!important}\n@media(max-width:360px){\n #soloRoot.solo-live .solo-logo{font-size:15px}\n #soloRoot.solo-live .solo-back,#soloRoot.solo-live .solo-vibrate{font-size:11px;padding:4px 7px}\n #soloRoot .solo-stat .solo-hearts.solo-hearts-five{--heart-size:16px}\n #soloRoot .solo-stat .solo-hearts.solo-hearts-six{--heart-size:14px}\n #soloRoot.solo-live .solo-wheel-wrap{--wheel-size:min(82vw,40dvh,295px)}\n}\n";
css.textContent += "\n/* Centros geométricos del marcador: cifra y etiqueta, sin desplazamiento hacia arriba. */\n#soloRoot.solo-live .solo-hud.compact .solo-stats .solo-stat{\n display:grid!important;grid-template-columns:minmax(0,1fr);\n grid-template-rows:minmax(0,1fr) 14px!important;\n align-items:center!important;align-content:center!important;\n justify-items:center!important;justify-content:stretch!important;\n gap:0!important;padding:4px 3px 5px!important;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stats .solo-stat>b:not(.solo-hearts){\n display:block;width:auto;height:auto!important;margin:0!important;\n place-self:center!important;line-height:1!important;\n font-size:clamp(24px,6.5vw,30px)!important;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stats .solo-stat>b.solo-hearts{\n place-self:center!important;height:29px!important;\n align-self:center!important;padding:0;\n}\n#soloRoot.solo-live .solo-hud.compact .solo-stats .solo-stat>small{\n align-self:center;justify-self:center;margin:0!important;\n line-height:14px!important;text-align:center\n}\n#soloRoot .solo-effect-tag.streak-bonus{border-color:#f3c776;color:#ffedb9;background:#40351d}\n";
css.textContent += "\n/* Preguntas móviles: tipografía protagonista y respuesta cerca del enunciado.\n   Se mantiene el alto fijo; el aire sobrante queda debajo de los controles. */\n#soloRoot.solo-live .solo-question-panel{\n justify-content:flex-start!important;\n align-items:stretch;\n gap:clamp(4px,.9dvh,8px)!important;\n}\n#soloRoot.solo-live .solo-question-panel .solo-question{\n display:block!important;\n flex:0 1 auto!important;\n align-self:stretch;\n min-height:auto!important;\n max-height:min(41dvh,330px);\n margin:clamp(15px,3.2dvh,29px) 0 12px!important;\n padding:0 3px;\n font-size:clamp(24px,6.7vw,33px)!important;\n line-height:1.18!important;\n text-align:center;\n text-wrap:balance;\n overflow:hidden;\n}\n#soloRoot.solo-live .solo-question-panel #soloAnswerForm{\n flex:0 0 auto!important;\n grid-template-rows:48px 50px;\n gap:8px;\n margin:2px 0 0!important;\n}\n#soloRoot.solo-live .solo-question-panel .solo-field{\n height:48px;\n font-size:17px!important;\n}\n#soloRoot.solo-live .solo-question-panel .solo-powers{\n flex:none;\n margin-top:6px!important;\n}\n#soloRoot.solo-live .solo-question-panel .solo-quiz-type{\n margin:0!important;\n flex:0 0 auto;\n}\n#soloRoot.solo-live .solo-question-panel .solo-options{\n flex:0 1 auto!important;\n grid-template-rows:repeat(2,minmax(60px,auto))!important;\n min-height:0!important;\n max-height:min(30dvh,190px)!important;\n margin:3px 0 7px!important;\n}\n#soloRoot.solo-live .solo-question-panel .solo-option{\n min-height:60px!important;\n font-size:clamp(14px,3.65vw,17px)!important;\n}\n#soloRoot.solo-live .solo-question-panel #soloMedia:not(:empty){\n flex:0 1 auto!important;\n min-height:65px;\n max-height:min(22dvh,150px);\n margin:4px 0;\n}\n#soloRoot.solo-live .solo-question-panel #soloHint{\n margin:1px 0 0!important;\n}\n#soloRoot.solo-live.solo-tight .solo-question-panel .solo-question{\n margin:clamp(9px,1.8dvh,16px) 0 8px!important;\n font-size:clamp(21px,6vw,27px)!important;\n max-height:min(36dvh,230px);\n}\n#soloRoot.solo-live.solo-tight .solo-question-panel #soloAnswerForm{\n grid-template-rows:43px 44px;\n gap:6px;\n}\n#soloRoot.solo-live.solo-tight .solo-question-panel .solo-field{height:43px}\n#soloRoot.solo-live.solo-tight .solo-question-panel .solo-options{\n grid-template-rows:repeat(2,minmax(48px,auto))!important;\n max-height:125px!important;\n}\n#soloRoot.solo-live.solo-tight .solo-question-panel .solo-option{\n min-height:48px!important;\n font-size:13px!important;\n}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel{\n justify-content:flex-start!important;\n gap:3px!important;\n}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-question{\n margin:4px 0 6px!important;\n font-size:clamp(18px,5vw,25px)!important;\n line-height:1.12!important;\n max-height:min(33dvh,140px);\n}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel #soloAnswerForm{\n grid-template-rows:39px 42px;\n gap:5px;\n margin:0!important;\n}\n#soloRoot.solo-live.solo-keyboard .solo-question-panel .solo-powers{\n margin-top:2px!important;\n}\n#soloRoot.solo-live .solo-question-panel.solo-cramped .solo-question{\n font-size:clamp(17px,5vw,22px)!important;\n margin:5px 0!important;\n max-height:min(27dvh,155px);\n}\n#soloRoot.solo-live .solo-question-panel.solo-cramped .solo-options{\n grid-template-rows:repeat(2,minmax(43px,auto))!important;\n max-height:110px!important;\n}\n#soloRoot.solo-live .solo-question-panel.solo-cramped .solo-option{min-height:43px!important}\n";
css.textContent += "\n/* Preguntas sorpresa: dorado. Intrusos: turquesa. Difíciles normales: violeta. */\n#soloRoot .solo-question-panel.solo-intruder-panel,\n#soloRoot .solo-result-panel.solo-intruder-panel{\n border:2px solid transparent;\n background:linear-gradient(150deg,#213452,#162641) padding-box,\n linear-gradient(115deg,#46d6cf,#8ceaf1,#418ee4,#61c7f2) border-box;\n box-shadow:0 0 17px #4dcac14b,inset 0 0 13px #5be5d41b;\n}\n#soloRoot .solo-question-panel.solo-intruder-panel .solo-tag{color:#8cece9!important}\n";
css.textContent += "\n#soloRoot.solo-live .solo-checkpoint-panel,#soloRoot.solo-live .solo-offer-panel{\n display:flex;flex-direction:column;align-items:stretch;justify-content:center;\n gap:clamp(9px,2dvh,16px);padding:clamp(14px,3dvh,22px)!important;overflow:hidden;\n}\n#soloRoot.solo-live .solo-checkpoint-panel h2,#soloRoot.solo-live .solo-offer-panel h2{font-size:clamp(22px,5.9vw,32px);line-height:1.15;margin:0}\n#soloRoot.solo-live .solo-checkpoint-panel .solo-kicker{font-size:clamp(12px,3.5vw,16px);color:#96e6db}\n#soloRoot.solo-live .solo-checkpoint-panel .solo-note,#soloRoot.solo-live .solo-offer-panel .solo-note{font-size:clamp(13px,3.6vw,16px);line-height:1.35;margin:0}\n#soloRoot .solo-checkpoint-options{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;width:100%;margin:6px 0}\n#soloRoot .solo-checkpoint-choice{\n display:flex;flex-direction:column;text-align:left;align-items:flex-start;\n gap:3px;width:100%;min-height:77px;padding:13px 15px;\n border:1px solid #8a9dd1;border-radius:15px;\n color:#fff;background:linear-gradient(120deg,#2b3d67,#1a2d4c);font:inherit;cursor:pointer;\n}\n#soloRoot .solo-checkpoint-choice b{font-size:clamp(15px,4.2vw,19px);line-height:1.2}\n#soloRoot .solo-checkpoint-choice span{font-size:clamp(11px,3vw,13px);color:#c9dafa;line-height:1.2}\n#soloRoot .solo-checkpoint-choice:disabled{opacity:.38;cursor:not-allowed}\n#soloRoot .solo-checkpoint-foot{font-size:11px;color:#b3c4de;text-align:center;margin:0}\n#soloRoot.solo-live .solo-sprint-mini{\n display:flex;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:12px;row-gap:4px;\n width:100%;margin-top:auto;padding:8px 10px;border-radius:10px;\n background:#152a49;border:1px solid #42678b;color:#b7e3e9;\n font-size:clamp(11px,3vw,13px);line-height:1.2;font-weight:750;\n}\n#soloRoot.solo-live .solo-sprint-mini span{color:#ffe2a3}\n#soloRoot.solo-live.solo-keyboard .solo-sprint-mini{display:none}\n#soloRoot.solo-live.solo-tight .solo-checkpoint-panel,#soloRoot.solo-live.solo-tight .solo-offer-panel{gap:8px;padding:10px!important}\n#soloRoot.solo-live.solo-tight .solo-checkpoint-choice{min-height:62px;padding:9px 11px}\n";
css.textContent += "\n/* Pantalla de resultado: pregunta, evaluación y respuestas se muestran juntas arriba. */\n#soloRoot.solo-live .solo-result-panel{\n justify-content:flex-start!important;\n align-items:stretch;\n gap:clamp(6px,1.2dvh,11px)!important;\n}\n#soloRoot.solo-live .solo-result-panel h2{\n display:block!important;\n flex:0 1 auto!important;\n align-self:stretch;\n min-height:0!important;\n height:auto!important;\n max-height:min(28dvh,240px);\n margin:clamp(7px,1.6dvh,16px) 0 clamp(8px,1.5dvh,14px)!important;\n padding:0 4px;\n font-size:clamp(20px,5.5vw,28px)!important;\n line-height:1.2!important;\n text-align:center;\n text-wrap:balance;\n overflow:hidden;\n}\n#soloRoot.solo-live .solo-result-panel .solo-ok,\n#soloRoot.solo-live .solo-result-panel .solo-no{margin:0!important}\n#soloRoot.solo-live .solo-result-panel .solo-result-answers{margin:0!important}\n#soloRoot.solo-live .solo-result-panel .solo-effect-log{margin:0!important}\n#soloRoot.solo-live .solo-result-panel .solo-note{\n margin:0!important;\n font-size:clamp(12px,3.2vw,14px)!important;\n line-height:1.35!important;\n}\n#soloRoot.solo-live .solo-result-panel .solo-cta{\n margin:clamp(6px,1.2dvh,12px) 0 0!important;\n}\n#soloRoot.solo-live.solo-tight .solo-result-panel h2{\n font-size:clamp(18px,5vw,25px)!important;margin:3px 0 6px!important\n}\n#soloRoot.solo-live .solo-result-panel.solo-cramped h2{\n max-height:20dvh;font-size:clamp(16px,4.5vw,21px)!important;\n margin:2px 0 5px!important;\n}\n";
css.textContent += "\n#soloRoot.solo-live .solo-result-panel .solo-hint-cost{\n width:100%;padding:7px 10px;border-radius:9px;\n color:#ffe7a9;background:#403520;\n border:1px solid #94754c;\n font-size:clamp(11px,3vw,13px);font-weight:800;\n line-height:1.25;text-align:center;\n}\n#soloRoot.solo-live .solo-question-panel [data-solo=\"hint\"]{\n white-space:normal;line-height:1.12;\n}\n";
css.textContent+=`
body #soloRoot{background:#12111a;color:#faf9f4;font-family:system-ui,sans-serif}
#soloRoot .solo-wrap{max-width:560px}
#soloRoot .solo-logo{font:italic 1000 21px/1 system-ui;letter-spacing:-1.6px}
#soloRoot .solo-back,#soloRoot .solo-vibrate,#soloRoot .solo-pill,#soloRoot .solo-option,#soloRoot .solo-crown-info,#soloRoot .solo-secondary.solo-cta{background:#2b2939!important;border:1px solid #49465b!important;color:#faf9f4!important;box-shadow:none!important;border-radius:11px}
#soloRoot .solo-panel:not(.solo-special-panel):not(.solo-hard-panel):not(.solo-intruder-panel):not(.solo-rescue-panel),#soloRoot .solo-hud,#soloRoot .solo-stat{background:#201f2b!important;border-color:#403d50!important;box-shadow:none!important}
#soloRoot .solo-stat:first-child b,#soloRoot .solo-kicker,#soloRoot .ts-finish>strong{color:#ddff58!important}
#soloRoot .solo-stat:last-child b{color:#ff94c7!important}
#soloRoot .solo-progress-track span,#soloRoot .solo-time #soloBar{background:#ddff58}
#soloRoot .solo-wheel-action,#soloRoot .solo-cta:not(.solo-secondary):not(.ts-risk){background:#ddff58!important;color:#12111a!important;text-shadow:none!important;border:0!important;box-shadow:none!important;font-weight:900}
#soloRoot .solo-wheel-action{box-shadow:0 0 0 5px #12111a!important}
#soloRoot .solo-wheel-action *{color:#12111a!important;text-shadow:none}
#soloRoot .solo-field,#soloRoot .solo-select{background:#17161f;color:white;border:1px solid #645f79;border-radius:11px;font-size:16px}
#soloRoot .solo-question{letter-spacing:-.025em;text-wrap:pretty}
#soloRoot .solo-note,#soloRoot .solo-stat small{color:#c3bfd3}
.ts-solo-home{padding:10px 4px 30px}
#soloRoot .ts-solo-home .solo-kicker{text-align:left;letter-spacing:.15em;font-size:11px}
.ts-solo-home h2{font:italic 1000 clamp(34px,10vw,52px)/1 system-ui;letter-spacing:-.065em;margin:6px 0 20px}
.ts-mode{display:grid;grid-template-columns:42px 1fr auto;align-items:center;text-align:left;gap:12px;width:100%;margin-bottom:9px;padding:clamp(12px,2.2svh,21px) 14px;background:#201f2b;border-radius:16px;color:#faf9f4;border:1px solid #383646}
.ts-mode[aria-pressed=true]{background:#613fdc;border-color:#a193ff}
.ts-mode i{font:italic 1000 26px/1 system-ui;color:#ff94c7;letter-spacing:-2px;text-align:center}
.ts-mode[aria-pressed=true] i{color:#ddff58}
.ts-mode b{display:block;font-size:clamp(16px,4.7vw,21px);letter-spacing:-.04em}
.ts-mode small,.ts-cats small{display:block;font-size:12px;line-height:1.28;margin-top:4px;color:#c9c6d9}
.ts-mode[aria-pressed=true] small{color:white}
.ts-mode em{font:700 12px system-ui;white-space:nowrap}
.ts-personal{display:flex;justify-content:space-between;margin:16px 0;border-block:1px solid #403d50;padding:12px 0;color:#c9c6d9;font-size:12px}
.ts-personal b{display:block;color:white;font-size:20px;font-variant-numeric:tabular-nums}
.ts-solo-home label,.ts-solo-home details{font-size:14px;color:#c9c6d9;line-height:1.5}
.ts-solo-home summary{padding:15px 0;cursor:pointer}
#soloRoot .ts-solo-home .solo-select{width:100%;margin-top:5px}
#soloRoot .ts-solo-home .solo-cta{margin-top:14px;border-radius:12px}
#soloRoot .ts-bank{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;flex:none}
.ts-bank small{grid-column:1/-1;color:#e0dcef;text-align:center;font-size:12px}
#soloRoot.solo-live .ts-bank button.solo-cta{padding:10px 3px!important;font-size:14px!important;margin:0!important;min-height:44px!important;border-radius:10px!important}
#soloRoot .ts-bank .ts-risk{background:#6744ed!important;color:white!important;border:0;box-shadow:none}
#soloRoot.solo-live .solo-result-panel,#soloRoot.solo-live .ts-pick{overflow-y:auto!important;overscroll-behavior:contain}
.ts-cats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.ts-cats button{background:#15141e;color:white;font-size:16px;font-weight:800;border-top:4px solid var(--accent);border-radius:11px;min-height:clamp(63px,11svh,100px)}
.ts-cats button:disabled{opacity:.42}
#soloRoot .ts-finish>strong{text-align:center;font:italic 1000 34px system-ui;letter-spacing:-1px}
@media(max-width:370px){.ts-mode{grid-template-columns:30px 1fr auto;gap:8px;padding:10px}.ts-mode i{font-size:21px}#soloRoot .solo-logo{font-size:16px}}
@media(prefers-reduced-motion:no-preference){.ts-mode:active,.ts-cats button:active{transform:scale(.97)}.ts-mode{transition:background .18s,transform .15s}}
`;
document.head.appendChild(css);
let state = null, tick = 0, spinning = false, wheelRotation = 0, mediaTicket = 0, chosenMode = 'classic', chosenLevel = 'both';
const HAPTIC_KEY='triviaSeisSoloHaptics';
let hapticsOn=true;
try{hapticsOn=localStorage.getItem(HAPTIC_KEY)!=='off'}catch{}
let wheelFrame=0,wheelToken=0,landingTimer=0;
// La Web Vibration API no expone potencia; los pulsos cortos se perciben como toques suaves.
const SOLO_HAPTIC={
 tap:6,spin:5,stop:[8,36,11],hint:[6,32,6],swap:[7,38,9],
 correct:[9,42,15],streak:[9,33,12,39,17],wrong:[22,85,20],
 life:[36,100,38],lifeGain:[8,37,14,40,20],shield:[7,35,7,38,11],shieldUse:[19,85,12],
 crown:[11,36,16,40,22],win:[10,35,15,37,19,40,24],
 gameover:[28,95,28,110,38],test:[6,45,10,45,15]
};
function soloVibrate(pattern){
 if(!hapticsOn||root.hidden||document.hidden||typeof navigator.vibrate!=='function')return false;
 try{return navigator.vibrate(typeof pattern==='string'?(SOLO_HAPTIC[pattern]||SOLO_HAPTIC.tap):pattern)!==false}catch{return false}
}
function stopWheelVibration(){
 try{if(typeof navigator.vibrate==='function')navigator.vibrate(0)}catch{}
}
function cancelWheelAnimation(){
 wheelToken++;if(wheelFrame)cancelAnimationFrame(wheelFrame);
 if(landingTimer)clearTimeout(landingTimer);
 landingTimer=0;wheelFrame=0;spinning=false;stopWheelVibration();
}

// La dificultad de las preguntas no cambia: solo hay más oportunidades de remontar.
function soloMaxLives(mode=state?.mode){return mode==='classic'?6:mode==='sprint'?5:4}
const SOLO_HEAL_COST=1000;
const SOLO_HINT_PENALTY=50;
function soloHintCount(){
 if(!state)return 0;
 return state.options?.length===4?Math.ceil((state.hiddenChoices?.length||0)/2):Math.max(0,Number(state.hintUses)||0);
}
function soloHintPenalty(){return soloHintCount()*SOLO_HINT_PENALTY;}

function soloHealActions(){
 if(!state||!['wheel','result'].includes(state.stage)||state.lives>=soloMaxLives()||(state.stage==='result'&&state.lastWasRescue&&state.lives===0))return '';
 const missing=Math.max(0,SOLO_HEAL_COST-state.points);
 return '<div class="solo-heal-actions"><button type="button" data-solo="heal" class="solo-heal-btn" '+(missing?'disabled':'')+'>❤️ Recuperar 1 vida · '+SOLO_HEAL_COST+' puntos</button><span class="solo-heal-progress">'+(missing?'Te faltan '+missing+' puntos':'Puedes recuperar una vida ahora')+'</span></div>';
}
function soloRescueActions(){
 if(!state||state.stage!=='result'||state.lives!==0||state.rescueUsed)return '';
 return '<div class="solo-rescue-actions"><strong>🆘 ¡Aún puedes salvar la partida!</strong><p>Responde otra pregunta de la misma dificultad. Si aciertas, recuperas 2 vidas; si fallas, se acaba. Disponible una sola vez por partida.</p><button type="button" class="solo-rescue-btn" data-solo="rescue">🆘 INTENTAR RESCATE</button></div>';
}

function soloPendingCheckpoint(){
 if(!state||state.mode!=='sprint')return 0;
 const claimed=Array.isArray(state.checkpointsClaimed)?state.checkpointsClaimed:[];
 return [5,10].find(level=>state.correct>=level&&!claimed.includes(level))||0;
}
function soloCheckpointHtml(){
 const step=Number(state.checkpoint||soloPendingCheckpoint()||5);
 const fullLife=state.lives>=soloMaxLives(),fullShield=state.shields>=2;
 return '<div class="solo-panel solo-game-panel solo-checkpoint-panel">'+
  '<div class="solo-kicker">🎁 PREMIO DE ETAPA · '+step+'/15</div><h2>¡Elige tu recompensa!</h2>'+
  '<p class="solo-note">Has alcanzado '+step+' avances. Elige una ventaja para seguir jugando.</p>'+
  '<div class="solo-checkpoint-options">'+
  '<button class="solo-checkpoint-choice" data-solo="checkpointLife" '+(fullLife?'disabled':'')+'><b>❤️ Recuperar 1 vida</b><span>'+(fullLife?'Ya tienes todas las vidas':'Un fallo más de margen')+'</span></button>'+
  '<button class="solo-checkpoint-choice" data-solo="checkpointShield"><b>🛡️ '+(fullShield?'2 pistas':'1 escudo + 1 pista')+'</b><span>'+(fullShield?'Escudos completos: obtienes pistas':'Protección y una pista adicional')+'</span></button>'+
  '<button class="solo-checkpoint-choice" data-solo="checkpointPoints"><b>💰 350 puntos + 1 cambio</b><span>Más opciones para remontar</span></button>'+
  '</div><p class="solo-checkpoint-foot">Una sola recompensa por etapa.</p></div>';
}
function soloSprintMilestone(){
 if(!state||state.mode!=='sprint')return '';
 const next=[5,10].find(n=>state.correct<n);
 return '<div class="solo-sprint-mini">'+(next?'🎁 Próximo premio: '+next+'/15':'🏁 Recta final')+
  ' <span>🔥 Racha '+(state.streak%3)+'/3 para +2 avances</span></div>';
}

const save=()=>{if(state)try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
function load(){try{
 let old=JSON.parse(localStorage.getItem(KEY)||'null');
 if(old?.v===2&&Array.isArray(old.pips)&&Array.isArray(old.used)&&(
  old.stage!=='finished'||(!old.lastCorrect&&!old.lastExpired&&BANK[old.qid]&&
   old.lastQText===BANK[old.qid][2]&&
   window.TRIVIA_MATCH?.(old.lastUserAnswer,BANK[old.qid])))){
  // Compatibilidad con partidas que ya habían gastado pistas en la versión antigua.
  if(!Array.isArray(old.hintPositions)){
   old.hintPositions=[];
   if(old.stage==='question'&&old.hintUses>0){
    const answer=Array.from(String(BANK[old.qid]?.[3]??'').trim());
    const indices=answer.map((ch,i)=>/[\p{L}\p{N}]/u.test(ch)?i:-1).filter(i=>i>=0);
    old.hintPositions=indices.slice(0,Math.min(indices.length-1,old.hintUses+1));
   }
  }
  // Las preguntas de intruso que estaban en curso no deben conservar el oro anterior.
  if(['question','result'].includes(old.stage)&&BANK[old.qid]){
   const meta=BANK[old.qid][8]||{};
   old.lastQSpecial=!!meta.surprise;
   old.lastQIntruder=meta.variant==='intruso'||meta.variant==='asociacion-falsa';
  }
  if(!Array.isArray(old.checkpointsClaimed))old.checkpointsClaimed=[];
  return old;
 }
 }catch{}return null}
function resetSave(){try{localStorage.removeItem(KEY)}catch{}}
function stopTimer(){if(tick){clearInterval(tick);tick=0}}
function close(){
 // Salir descarta la partida, no la suspende.
 if(state&&state.stage!=='finished'&&!confirm('¿Salir del modo individual y eliminar la partida actual? No podrás recuperarla.'))return;
 stopTimer();cancelWheelAnimation();mediaTicket++;
 window.TRIVIA_FX?.cancel?.();
 resetSave();state=null;root.hidden=true;document.body.style.overflow='';
}
// Solo reevalúa el ÚLTIMO fallo guardado cuando el corrector lo reconoce como acierto.
function regradeSavedSoloAnswer(){
 if(!state||!['result','finished'].includes(state.stage)||state.lastCorrect||state.lastExpired)return;
 const q=BANK[state.qid];
 const original=String(state.lastQText||'');
 const typed=String(state.lastUserAnswer||'');
 const simple=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const sameQuestion=q?.[2]===state.lastQText&&q?.[3]===state.lastAnswer;
 // Corregir automáticamente el último fallo si la actualización ha reparado una pregunta ambigua.
 const fixedHabitat=/conjunto de casas agrupadas en un n[uú]cleo [uú]nico/i.test(original)
   &&simple(typed)==='habitat concentrado'&&simple(q?.[3])==='poblamiento concentrado';
 const fixedAquifer=/dep[oó]sito subterr[aá]neo de agua.*materiales impermeables/i.test(original)
   &&simple(typed)==='acuifero'&&simple(q?.[3])==='acuifero confinado';
 if(!q||!typed||!(sameQuestion||fixedHabitat||fixedAquifer)||
    !(fixedHabitat||fixedAquifer||window.TRIVIA_MATCH?.(typed,q)))return;
 const lostLives=Math.max(0,Number(state.lastChange?.livesBefore??state.lives)-Number(state.lives||0));
 const usedShields=Math.max(0,Number(state.lastChange?.shieldsBefore??state.shields)-Number(state.shields||0));
 state.lives=Math.max(Number(state.lives||0),Number(state.lastChange?.livesBefore||0));
 if(state.lastWasRescue)state.lives=Math.max(state.lives,2);
 state.shields=Math.max(Number(state.shields||0),Number(state.lastChange?.shieldsBefore||0));
 state.streak=Math.max(1,Number(state.lastChange?.streakBefore||0)+1);
 state.bestStreak=Math.max(Number(state.bestStreak||0),state.streak);
 const oldProgress=Number(state.correct||0);
 state.realCorrect=(Number.isFinite(Number(state.realCorrect))?Number(state.realCorrect):Math.max(0,oldProgress-Number(state.bonusCorrect||0)))+1;
 state.correct=oldProgress+1;
 state.lastProgressBonus=0;
 if(state.mode==='sprint'&&state.streak%3===0){
  state.lastProgressBonus=Math.max(0,Math.min(2,Number(state.goal)-state.correct));
  state.correct+=state.lastProgressBonus;
  state.bonusCorrect=Number(state.bonusCorrect||0)+state.lastProgressBonus;
 }
 if(state.mode==='sprint')state.correct=Math.min(state.goal,state.correct);
 const wasRisk=/penalizaci[oó]n del reto/i.test(state.lastMessage||'');
 const wasBomb=/pregunta bomba|bonus \+200/i.test(state.lastMessage||'');
 const bonus=(wasRisk||q[8]?.surprise||wasBomb)?2:1;
 const fire=state.streak>=3?2:1;
 const gained=(q[8]?.surprise?500+Math.min(100,state.streak*10):
  (q[1]==='dificil'?150:100)*bonus+Math.min(100,state.streak*10))*fire+(wasBomb?200:0);
 const hintPenalty=Math.min(gained,soloHintPenalty());
 const awarded=Math.max(0,gained-hintPenalty);
 state.lastHintPenalty=hintPenalty;
 state.points=Number(state.points||0)+awarded;
 if(state.mode==='classic'){
  state.pips[state.cat]=Math.min(3,Number(state.pips[state.cat]||0)+bonus);
  state.stars=state.pips.filter(n=>n===3).length;
 }
 state.lastCorrect=true;
 state.lastMessage='✅ CORRECCIÓN AUTOMÁTICA · Tu respuesta era válida. +'+awarded+
  ' puntos. '+(lostLives?'Recuperas '+lostLives+' vida'+(lostLives===1?'':'s')+'. ':'')+
  (usedShields?'Recuperas '+usedShields+' escudo'+(usedShields===1?'':'s')+'. ':'')+
  'La partida continúa con el resultado corregido.';
 state.lastEffects=[];
 state.endReason='';
 state.stage='result';
 save();
}
function open(){
 root.hidden=false;document.body.style.overflow='hidden';state=load();
 regradeSavedSoloAnswer();
 if(state&&state.stage==='question'&&Date.now()>Number(state.deadline))grade('',true);
 else render();
}
const currentCat=()=>state?.cat??0;
const playerQuestion=()=>BANK[state?.qid]||null;

let soloViewportPending=0;
function syncSoloViewport(){
 if(root.hidden)return;
 const vv=window.visualViewport;
 const height=Math.max(230,Math.round(vv?.height||window.innerHeight));
 const top=Math.max(0,Math.round(vv?.offsetTop||0));
 root.style.setProperty('--solo-view-height',height+'px');
 root.style.setProperty('--solo-view-top',top+'px');
 const focused=root.contains(document.activeElement)&&document.activeElement?.id==='soloAnswer';
 root.classList.toggle('solo-keyboard',focused);
 root.classList.toggle('solo-tight',height<690&&!focused);
 if(soloViewportPending)cancelAnimationFrame(soloViewportPending);
 soloViewportPending=requestAnimationFrame(()=>{
  soloViewportPending=0;
  if(root.hidden||!state)return;
  const panel=root.querySelector('.solo-question-panel,.solo-result-panel');
  const title=panel?.querySelector('.solo-question,h2');
  if(!panel||!title)return;
  // Reducir texto antes de ocultar contenidos, incluso en resultados con vidas extra.
  panel.classList.remove('solo-cramped');
  title.style.removeProperty('font-size');
  for(let n=0;n<12;n++){
   if(panel.scrollHeight<=panel.clientHeight+2&&title.scrollHeight<=title.clientHeight+2)break;
   const size=parseFloat(getComputedStyle(title).fontSize);
   if(size<=13.5)break;
   title.style.setProperty('font-size',(size-1)+'px','important');
  }
  if(panel.scrollHeight>panel.clientHeight+2){
   panel.classList.add('solo-cramped');
   for(let n=0;n<5;n++){
    if(panel.scrollHeight<=panel.clientHeight+2&&title.scrollHeight<=title.clientHeight+2)break;
    const size=parseFloat(getComputedStyle(title).fontSize);
    if(size<=13.5)break;
    title.style.setProperty('font-size',(size-1)+'px','important');
   }
  }
 });
}
window.addEventListener('resize',syncSoloViewport,{passive:true});
window.visualViewport?.addEventListener('resize',syncSoloViewport,{passive:true});
window.visualViewport?.addEventListener('scroll',syncSoloViewport,{passive:true});
root.addEventListener('focusin',e=>{if(e.target?.id==='soloAnswer')syncSoloViewport()});
root.addEventListener('focusout',e=>{if(e.target?.id==='soloAnswer')requestAnimationFrame(syncSoloViewport)});

function screen(content){
 const supported=typeof navigator.vibrate==='function';
 const hapticButton='<button class="solo-vibrate" type="button" data-solo="haptics" aria-pressed="'+(hapticsOn?'true':'false')+'" title="'+(supported?'Activar o desactivar la vibración':'Este navegador no permite vibración')+'" '+(supported?'':'disabled')+'>'+(supported?(hapticsOn?'📳':'🔕'):'🔕')+' <span>Vibración</span></button>';
 root.classList.toggle('solo-live',!!state);
 root.innerHTML='<div class="solo-wrap"><div class="solo-top"><div class="solo-logo">TRIVIA<span style="color:#ddff58">SEIS</span></div>'+hapticButton+'<button class="solo-back" data-solo="close" type="button">'+(state?'Salir y borrar':'Salir')+'</button></div>'+content+'</div>';
 syncSoloViewport();
}
function actionButton(cmd,title,cl='solo-cta'){return '<button class="'+cl+'" data-solo="'+cmd+'">'+title+'</button>'}
// Cada pista descubre una posición aleatoria nueva; jamás revela la respuesta entera.
function soloHintParts(){
 const chars=Array.from(String(playerQuestion()?.[3]??'').trim());
 const isLetter=ch=>/[\p{L}\p{N}]/u.test(ch);
 const letterIndexes=chars.map((ch,i)=>isLetter(ch)?i:-1).filter(i=>i>=0);
 const max=Math.max(0,letterIndexes.length-1);
 const visible=new Set(Array.isArray(state?.hintPositions)?state.hintPositions:[]);
 const shown=letterIndexes.filter(i=>visible.has(i)).length;
 const mask=chars.map((ch,i)=>!isLetter(ch)||visible.has(i)?ch:'·').join('');
 return {max,shown,mask,letterIndexes,visible};
}
function canUseSoloHint(){
 if(!state||state.stage!=='question'||state.aids.hint<1)return false;
 if(state.options?.length===4)return (state.hiddenChoices?.length||0)<2;
 const {max,shown}=soloHintParts();
 return max>shown;
}
function soloHintText(){
 if(state.options?.length===4)return (state.hiddenChoices?.length||0)>=2?'Comodín 50:50: eliminadas dos opciones incorrectas.':'';
 return soloHintParts().shown?'Pista: «'+soloHintParts().mask+'» · −'+soloHintPenalty()+' puntos de este premio por pistas.':'';
}
function summary(){
 const compact=true; // mismo alto de marcador en ruleta, pregunta y resultado
 const maxLives=soloMaxLives();
 const recent=state.stage==='result'?state.lastChange||{}:{};
 const prevLives=recent.livesBefore??state.lives;
 const prevShields=recent.shieldsBefore??state.shields;
 const livesDelta=state.lives-prevLives;
 const shieldsDelta=state.shields-prevShields;
 const hearts=Array.from({length:maxLives},(_,i)=>{
  const lost=i>=state.lives;
  const changedToLost=state.stage==='result'&&i>=state.lives&&i<prevLives;
  const changedToFull=state.stage==='result'&&i>=prevLives&&i<state.lives;
  return '<span class="solo-heart '+(lost?'lost ':'')+(changedToLost?'solo-heart-just-lost ':'')+(changedToFull?'solo-heart-just-gained':'')+'"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12 21.1 3.58 12.75C.95 10.14 1.03 5.98 3.72 3.7c2.5-2.14 6.23-1.54 8.28.92 2.05-2.46 5.78-3.06 8.28-.92 2.69 2.28 2.77 6.44.14 9.05L12 21.1Z"/></svg></span>';
 }).join('');
 const lifePulse=livesDelta<0?'solo-life-loss':livesDelta>0?'solo-life-gain':'';
 const shieldPulse=shieldsDelta<0?'solo-shield-use':shieldsDelta>0?'solo-shield-gain':'';
 const stats='<div class="solo-stats"><div class="solo-stat"><b>'+state.points+'</b><small>PUNTOS</small></div>'+
  '<div class="solo-stat '+lifePulse+'"><b class="solo-hearts'+(maxLives>=6?' solo-hearts-six':maxLives>=5?' solo-hearts-five':' solo-hearts-few')+'" aria-label="'+state.lives+' vidas restantes">'+hearts+'</b><small>VIDAS</small></div>'+
  '<div class="solo-stat"><b>'+state.streak+'</b><small>RACHA</small></div></div>';
 // Las categorías no ocupan espacio en el marcador individual; Conquista las consulta bajo demanda.
 const inventory='<div class="solo-inventory"><span class="solo-shield-stat '+shieldPulse+'" data-solo-stat="shields" aria-label="'+state.shields+' escudos disponibles">🛡️ '+state.shields+' escudos</span>'+
  (state.mode==='classic'?'<button class="solo-crown-info" type="button" data-solo="crownInfo" aria-label="Consultar el progreso de las seis coronas">👑 '+state.stars+'/6 coronas · Ver progreso</button>':'')+
  '<span>'+state.correct+(state.mode==='sprint'?' avances':' aciertos')+(state.mode==='sprint'?' / '+state.goal:'')+'</span></div>';
 const value=state.mode==='classic'?state.pips.reduce((a,n)=>a+n,0):state.mode==='survival'?state.correct:Math.min(state.goal,state.correct);
 const goal=state.mode==='classic'?18:state.mode==='survival'?Math.max(10,Math.ceil((state.correct+1)/10)*10):state.goal;
 const prog='<div class="solo-progress" role="group" aria-label="Progreso de la partida"><div class="solo-progress-label"><span>'+(state.mode==='classic'?'CONQUISTA':state.mode==='survival'?'SUPERVIVENCIA':'DESAFÍO 15')+'</span><strong>'+value+' / '+goal+'</strong></div><div class="solo-progress-track" role="progressbar" aria-valuenow="'+value+'" aria-valuemin="0" aria-valuemax="'+goal+'"><span style="width:'+(value/goal*100)+'%"></span></div><div class="solo-progress-foot">'+(state.mode==='classic'?state.stars+' de 6 coronas completadas':state.mode==='survival'?state.asked+' preguntas resistidas':Math.max(0,state.goal-state.correct)+' avances para completar el desafío')+'</div></div>';
 const crownTip=state.mode==='classic'&&state.stage==='wheel'?'<div class="solo-crown-tip">👑 Completa 3 avances en cada categoría para ganar su corona. Consigue las 6.</div>':'';
 return '<div class="solo-hud'+(compact?' compact':'')+'">'+stats+prog+inventory+crownTip+(state.medals?.length?'<div class="solo-inventory">🏅 '+state.medals.length+' logros conseguidos</div>':'')+'</div>';
}
function wheelSvg(){
 const step=2*Math.PI/6,cx=150,cy=150,r=145;
 return '<svg viewBox="0 0 300 300" class="solo-wheel-svg" style="width:100%;height:100%" role="img" aria-label="Ruleta de seis categorías">'+
 colors.map((col,i)=>{
  const a=i*step-Math.PI/2,b=(i+1)*step-Math.PI/2;
  const x1=cx+r*Math.cos(a),y1=cy+r*Math.sin(a),x2=cx+r*Math.cos(b),y2=cy+r*Math.sin(b);
  return '<path d="M 150 150 L '+x1+' '+y1+' A '+r+' '+r+' 0 0 1 '+x2+' '+y2+' Z" fill="'+col+'" stroke="#111a34" stroke-width="3" opacity="'+(state.pips[i]===3?'.28':'1')+'"/>';
 }).join('')+'<circle cx="150" cy="150" r="141" fill="none" stroke="#ffffff53" stroke-width="2"/><circle cx="150" cy="150" r="57" fill="#131e3a" stroke="#ffffff5a" stroke-width="3"/></svg>';
}
function wheelIconsHtml(){
 return '<div class="solo-wheel-icons" id="soloWheelIcons" aria-hidden="true">'+icons.map((v,i)=>
  '<span class="solo-wheel-icon" style="--cc:'+colors[i]+'" data-solo-icon="'+i+'">'+v+'</span>'
 ).join('')+'</div>';
}
function paintWheel(angle){
 const disc=root.querySelector('#soloDisc');
 if(disc)disc.style.transform='rotate('+angle+'deg)';
 const iconsWrap=root.querySelector('#soloWheelIcons');
 if(!iconsWrap)return;
 Array.from(iconsWrap.children).forEach((badge,i)=>{
  const a=(-60+i*60+angle)*Math.PI/180;
  badge.style.left=(50+30*Math.cos(a))+'%';
  badge.style.top=(50+30*Math.sin(a))+'%';
 });
}
function soloWon(){
 return state.mode==='classic'?state.pips.every(n=>n===3):state.mode==='sprint'&&state.correct>=state.goal;
}
function collectPot(){
 const prize=state.pot||0;
 state.points+=prize;
 state.banked=(state.banked||0)+prize;
 state.pot=0;
 return prize;
}
function settlePot(correct){
 if(!correct){
  if(state.pot)state.lastMessage+=' Pierdes el bote de '+state.pot+' puntos.';
  state.pot=0;
  return;
 }
 state.pot=state.pot===250?500:state.pot===100?250:100;
 if(state.pot===500||soloWon()){
  const prize=collectPot();
  state.lastMessage+=' Bote cobrado · +'+prize+' pts.';
  if(prize===500&&!soloWon()){
   state.pickPass=true;
   state.lastMessage+=' Elige la próxima categoría.';
  }
 }
}
function resultActions(){
 if(!state.pot||!state.lastCorrect)return actionButton('next',!state.lives?'Terminar partida →':soloWon()?'Ver resultado →':'Continuar →');
 return '<div class="ts-bank"><small>Bote · Si fallas la siguiente, lo pierdes</small>'+
 actionButton('bank','Cobrar +'+state.pot,'solo-cta')+actionButton('next','Ir a por '+(state.pot===100?250:500),'solo-cta ts-risk')+'</div>';
}
function pickMenu(){
 return '<div class="solo-panel solo-game-panel ts-pick"><div class="solo-kicker">BOTE COMPLETO · +500</div><h2>Tu próxima categoría</h2><div class="ts-cats">'+names.map((name,i)=>{
  const done=state.mode==='classic'&&state.pips[i]===3;
  return '<button data-solo="selectCat" data-cat="'+i+'" style="--accent:'+colors[i]+'" '+(done?'disabled':'')+'>'+name+'<small>'+(done?'Completada':state.mode==='classic'?state.pips[i]+'/3 avances':'Elegir →')+'</small></button>';
 }).join('')+'</div>'+actionButton('keepSpin','Prefiero girar la ruleta','solo-cta solo-secondary')+'</div>';
}
function render(){
 if(root.hidden)return;
 stopTimer();
 if(state?.stage==='wheel'&&!state.pickPass)state.picked=false;
 if(!state){
  const record=soloRecords()[chosenMode]||{};
  const modes=[['classic','Conquista','Completa las seis categorías','6 vidas','Ⅵ'],['sprint','Desafío 15','Suma 15 avances. Tres seguidas dan dos extra','5 vidas','15'],['survival','Supervivencia','Aguanta y supera tu récord','4 vidas','∞']];
  const choices=modes.map(([id,title,desc,lives,mark])=>'<button type="button" class="ts-mode" aria-pressed="'+(id===chosenMode)+'" data-solo="'+id+'"><i>'+mark+'</i><span><b>'+title+'</b><small>'+desc+'</small></span><em>'+lives+'</em></button>').join('');
  screen('<div class="ts-solo-home"><div class="solo-kicker">INDIVIDUAL</div><h2>Elige tu reto</h2>'+choices+
   '<div class="ts-personal"><span>Récord <b>'+Number(record.points||0).toLocaleString('es-ES')+'</b></span><span>Mejor racha <b>'+Number(record.streak||0)+'</b></span><span>Partidas <b>'+Number(record.plays||0)+'</b></span></div>'+
   '<label for="soloDifficulty">Dificultad</label><select id="soloDifficulty" class="solo-select"><option value="both">Media y difícil</option><option value="media">Media</option><option value="dificil">Difícil</option></select>'+
   actionButton('start','Jugar →')+'<details><summary>Bote, vidas y ayudas</summary><p>Cobra 100 puntos tras acertar o juega por 250 y después por 500. Un fallo vacía el bote. Al llegar a 500 cobras automáticamente y eliges categoría si sigues jugando.</p><p>Cada tres aciertos recuperas una vida si te falta alguna. Puedes comprar otra por 1.000 puntos. Los dos primeros cambios son gratis y los siguientes cuestan 500. Cada pista descuenta 50 del premio.</p><div id="soloHapticsMessage">'+(typeof navigator.vibrate==='function'?'<button data-solo="testHaptics" '+(hapticsOn?'':'disabled')+'>Probar vibración</button>':'Vibración no disponible.')+'</div></details></div>');
  const selector=root.querySelector('#soloDifficulty');if(selector)selector.value=chosenLevel;return;
 }
 let main=summary();
 if(state.stage==='wheel'&&state.pickPass){main+=pickMenu()}else if(state.stage==='wheel'){
  main+='<div class="solo-panel solo-game-panel solo-wheel-panel"><div class="solo-kicker">'+(state.mode==='classic'?'CONQUISTA LAS SEIS CORONAS':state.mode==='survival'?'SUPERVIVENCIA · SIN LÍMITE':'DESAFÍO DE 15 AVANCES')+'</div><h2>Gira la ruleta</h2><div class="solo-wheel-wrap"><div class="solo-pointer"></div><div id="soloDisc" class="solo-disc">'+wheelSvg()+'</div>'+wheelIconsHtml()+'<button class="solo-wheel-center solo-wheel-action" data-solo="spin" type="button" aria-label="Girar la ruleta"><span aria-hidden="true">↻</span><b>GIRAR</b></button></div><div id="soloSpinStatus" class="solo-spin-status" aria-live="polite">'+(state.pot?'Bote en juego · '+state.pot+' → '+(state.pot===100?250:500)+' pts':'Gira para descubrir la categoría')+'</div>'+soloHealActions()+'<p class="solo-note">Cada tres aciertos recuperas una vida si te falta alguna.</p></div>';
 }else if(state.stage==='checkpoint'){
  main+=soloCheckpointHtml();
 }else if(state.stage==='offer'){
  main+=state.mode==='sprint'&&state.offerKind==='flash'?
   '<div class="solo-panel solo-game-panel solo-offer-panel"><div class="solo-kicker">⚡ RONDA RELÁMPAGO</div><h2>¿Respondes en 25 segundos?</h2><p class="solo-note">Misma dificultad, menos tiempo. Si aciertas: <b>+350 puntos y +1 avance extra</b>. Si fallas, pierdes una vida como siempre.</p>'+actionButton('flash','⚡ ACEPTAR RONDA RELÁMPAGO')+actionButton('normal','PREGUNTA NORMAL','solo-cta solo-secondary')+'</div>':
   '<div class="solo-panel solo-game-panel solo-offer-panel"><div class="solo-kicker">🎲 DOBLE O NADA</div><h2>¿Quieres arriesgar?</h2><p class="solo-note">Pregunta difícil de <b>'+names[state.cat]+'</b>. Si aciertas: <b>puntos dobles'+(state.mode==='sprint'?' y +1 avance extra':'')+'</b>. Si fallas, pierdes una vida adicional.</p>'+actionButton('risk','🔥 ACEPTAR DOBLE O NADA')+actionButton('normal','PREGUNTA NORMAL','solo-cta solo-secondary')+'</div>';
 }else if(state.stage==='question'){
  const q=playerQuestion(); if(!q){state.stage='wheel';save();render();return}
  let seconds=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));
  main+='<div class="solo-panel solo-game-panel solo-question-panel'+(q[8]?.surprise?' solo-special-panel':q[8]?.variant==='intruso'||q[8]?.variant==='asociacion-falsa'?' solo-intruder-panel':q[1]==='dificil'?' solo-hard-panel':state.rescueActive?' solo-rescue-panel':'')+'">'+(state.rescueActive?'<div class="solo-rescue-heading">🆘 PREGUNTA DE RESCATE · +2 VIDAS</div>':q[8]?.surprise?'<div class="solo-surprise-heading">🎁 SORPRESA <span>500 PUNTOS · AVANCE DOBLE</span></div>':'<div class="solo-tag" style="color:'+colors[state.cat]+'">'+names[state.cat].toUpperCase()+' · '+(q[1]==='dificil'?'DIFÍCIL':'MEDIA')+(state.risk?' · ⚡ RETO':'')+(state.pot?' · BOTE '+state.pot:'')+(state.bomb?' · 💣 BONUS +200':'')+(q[8]?.mythology?' · 🏺 MITOLOGÍA':'')+'</div>')+'<div class="solo-kicker" id="soloCountdown">⏳ '+seconds+' SEGUNDOS</div><div class="solo-time"><div id="soloBar" style="width:'+Math.max(0,seconds/state.seconds*100)+'%"></div></div><div class="solo-question">'+htmlEscape(q[2])+'</div>'+(state.options?.length===4?'<div class="solo-quiz-type">'+(q[8]?.special_choice?((q[8]?.variant==='intruso'||q[8]?.variant==='asociacion-falsa')?'🚫 ENCUENTRA EL INTRUSO':'🎯 PREGUNTA ESPECIAL · 4 OPCIONES'):'🎯 RONDA ESPECIAL · 4 OPCIONES')+'</div>':'')+'<div id="soloMedia"></div>'+(state.options?.length===4?'<div class="solo-options">'+state.options.map((answer,i)=>'<button class="solo-option" type="button" data-solo="option" data-idx="'+i+'" '+(state.hiddenChoices?.includes(i)?'disabled':'')+'>'+htmlEscape(answer)+'</button>').join('')+'</div>':'<form id="soloAnswerForm"><input class="solo-field" id="soloAnswer" autocomplete="off" maxlength="120" placeholder="Escribe tu respuesta" required>'+actionButton('submit','Responder →')+'</form>')+'<div class="solo-powers"><button class="solo-pill" data-solo="hint" '+(!canUseSoloHint()?'disabled':'')+'>'+(state.options?.length===4?'💡 50:50':'💡 Pista')+' (−50 pts) · '+state.aids.hint+'</button><button class="solo-pill" data-solo="swap" '+(state.aids.swap>0||state.points>=500?'':'disabled')+' title="'+(state.aids.swap>0?'Usar cambio gratuito':'Cambiar de pregunta: cuesta 500 puntos')+'">'+(state.aids.swap>0?'🔄 Cambiar · '+state.aids.swap:'🔄 Cambiar · 500 pts')+'</button><button class="solo-pill" data-solo="shield" '+(state.aids.shield===0||state.shields>=2?'disabled':'')+'>🛡️ Escudo · '+state.aids.shield+'</button></div><p class="solo-note" id="soloHint">'+htmlEscape(soloHintText())+'</p>'+soloSprintMilestone()+'</div>';
 }else if(state.stage==='result'){
  const entered=String(state.lastUserAnswer??'').trim();
  const own=entered?htmlEscape(entered):'<span class="solo-empty">'+(state.lastExpired?'Sin responder (tiempo agotado)':'Sin respuesta')+'</span>';
  const events=(state.lastEffects||[]).map(item=>'<span class="solo-effect-tag '+htmlEscape(item.kind)+'">'+htmlEscape(item.symbol)+' '+htmlEscape(item.short)+'</span>').join('');
  main+='<div class="solo-panel solo-game-panel solo-result-panel'+(state.lastQSpecial?' solo-special-panel':state.lastQIntruder?' solo-intruder-panel':state.lastQDifficulty==='dificil'?' solo-hard-panel':'')+'"><div class="solo-kicker">'+(state.lastCorrect?'RESPUESTA CORRECTA':'RESPUESTA INCORRECTA')+'</div><h2>'+htmlEscape(state.lastQText)+'</h2>'+
    '<div class="'+(state.lastCorrect?'solo-ok':'solo-no')+'">'+(state.lastCorrect?'✓ ¡ACERTASTE!':'✕ FALLO')+'</div>'+
    '<div class="solo-result-answers"><div class="solo-answer-row '+(state.lastCorrect?'':'user-wrong')+'"><span class="solo-answer-label">Tu respuesta</span><strong class="solo-answer-value">'+own+'</strong></div>'+
    '<div class="solo-answer-row correct"><span class="solo-answer-label">Respuesta correcta</span><strong class="solo-answer-value">'+htmlEscape(state.lastAnswer)+'</strong></div></div>'+
    (state.lastCorrect&&state.lastHintPenalty?'<div class="solo-hint-cost">💡 Pistas utilizadas: −'+state.lastHintPenalty+' puntos de esta respuesta</div>':'')+
    (events?'<div class="solo-effect-log" aria-label="Cambios de vidas, escudos y coronas">'+events+'</div>':'')+
    '<p class="solo-note">'+htmlEscape(state.lastMessage)+'</p>'+soloRescueActions()+soloHealActions()+resultActions()+'</div>';
 }else if(state.stage==='finished'){
  main+='<div class="solo-panel solo-game-panel solo-result-panel ts-finish"><div class="solo-kicker">'+(state.newRecord?'NUEVO RÉCORD':'FIN DE PARTIDA')+'</div><h2>'+htmlEscape(state.endReason||'Partida terminada')+'</h2><strong>'+state.points.toLocaleString('es-ES')+' pts</strong><p class="solo-note">'+Number(state.realCorrect??state.correct)+' de '+state.asked+' respuestas correctas · Mejor racha '+state.bestStreak+'<br>Ganado en botes · '+(state.banked||0)+' pts<br>Récord del modo · '+Number(soloRecords()[state.mode]?.points||0)+' pts</p>'+actionButton('again','Repetir reto ↻')+actionButton('modes','Cambiar de modo','solo-cta solo-secondary')+'</div>';
 }
 screen(main);if(state.stage==='wheel'&&!state.pickPass)paintWheel(wheelRotation);if(state.stage==='question'){loadPhoto();startTimer()}
}
// Historial persistente: una partida nueva no debe reciclar preguntas que el jugador ya ha visto.
// En Cine, distintas formulaciones sobre la misma película se consideran el mismo tema.
const SOLO_QUESTION_HISTORY_KEY='triviaSeisSoloQuestionsSeenV1';
const soloNorm=v=>String(v??'').toLocaleLowerCase('es').normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function soloQuestionTopic(q){
 if(!q)return '';
 const common=window.TRIVIA_QUESTION_TOPIC?.(q);
 if(common)return common;
 const prompt=soloNorm(q[2]),answer=soloNorm(q[3]);
 if(q[0]==='cine'){
  if(/\bnader y simin\b|\buna separacion\b/.test(prompt+' '+answer))return 'cine:pelicula:nader-simin';
  if(/^(que pelicula|cual pelicula|en que pelicula|que filme|cual filme|que cinta|cual cinta|que largometraje|como se titula la pelicula)/.test(prompt)
     && answer.length>=6 && !/^\d+$/.test(answer))return 'cine:pelicula:'+answer;
  const title=String(q[2]).match(/«([^»]+)»/);
  if(title&&soloNorm(title[1]).length>=10)return 'cine:pelicula:'+soloNorm(title[1]);
 }
 return 'pregunta:'+prompt;
}
function soloReadQuestionHistory(){
 try{const data=JSON.parse(localStorage.getItem(SOLO_QUESTION_HISTORY_KEY)||'[]');
  return Array.isArray(data)?data.filter(v=>typeof v==='string'&&v.length<240).slice(-12000):[];
 }catch{return []}
}
const soloQuestionHistory=new Set(soloReadQuestionHistory());
function soloRememberQuestion(q){
 const key=soloQuestionTopic(q);
 if(!key)return;
 soloQuestionHistory.delete(key);soloQuestionHistory.add(key);
 while(soloQuestionHistory.size>12000)soloQuestionHistory.delete(soloQuestionHistory.values().next().value);
 try{localStorage.setItem(SOLO_QUESTION_HISTORY_KEY,JSON.stringify([...soloQuestionHistory]))}catch{}
}
function candidates(cat,level){
 const seenTopics=new Set(state.used.map(i=>soloQuestionTopic(BANK[i])));
 const pool=BANK.map((q,i)=>(q[0]===byCat[cat]&&!q[8]?.surprise&&!state.used.includes(i)
  &&!seenTopics.has(soloQuestionTopic(q))&&!q[8]?.geo_visual
  &&(!q[8]||!!q[8].src||!!q[8].wiki||!!q[8].mythology||!!q[8].special_choice)
  &&(!level||level==='both'||q[1]===level))?i:-1).filter(i=>i>=0);
 return pool;
}
function createSoloOptions(q){
  return window.TRIVIA_OPTIONS?.make(q,BANK,4,(candidate,question)=>!!window.TRIVIA_MATCH?.(candidate,question))||[];
}
function startQuestion(){
 let pool=candidates(state.cat,state.risk?'dificil':state.diff);
 if(!pool.length&&state.risk)pool=candidates(state.cat,state.diff);
 if(!pool.length)pool=candidates(state.cat,'both');
 if(!pool.length){state.stage='wheel';save();render();return}
 // Priorizar contenidos inéditos entre partidas; si se agotan, usar otros no vistos en ESTA partida.
 const fresh=pool.filter(i=>!soloQuestionHistory.has(soloQuestionTopic(BANK[i])));
 if(fresh.length)pool=fresh;
 const specials=pool.filter(i=>BANK[i]?.[8]?.special_choice);
 const surpriseId=!state.picked&&!state.risk&&!state.rescueActive?(window.TRIVIA_SURPRISE_PICK?.(state.used,!!state.surpriseSeen)??-1):-1;
 const regular=pool.filter(i=>!BANK[i]?.[8]?.special_choice);
 const take=a=>a[Math.floor(Math.random()*a.length)];
 const showSpecial=specials.length>0&&(!regular.length||Math.random()<.12);
 const id=surpriseId>=0?surpriseId:(showSpecial?take(specials):take(regular.length?regular:specials));
 if(surpriseId>=0)state.surpriseSeen=true;
 state.qid=id;state.used.push(id);soloRememberQuestion(BANK[id]);state.asked++;state.stage='question';state.seconds=state.rescueActive?65:state.flashActive?25:state.mode==='sprint'?50:BANK[id][1]==='dificil'?65:55;state.deadline=Date.now()+state.seconds*1000;
 // La respuesta escrita es la regla. Las elecciones son una excepción difícil.
 const question=BANK[id];
 state.options=question[8]?.surprise?[]:(question[8]?.special_choice||(question[1]==='dificil'&&Math.random()<.17)?createSoloOptions(question):[]);
 state.hiddenChoices=[];state.hintUses=0;state.hintPositions=[];state.lastHintPenalty=0;
 save();render();
}
function spin(){
 if(state?.pickPass||spinning||!state||state.stage!=='wheel')return;
 const available=byCat.map((_,i)=>i).filter(i=>state.mode!=='classic'||state.pips[i]<3);
 if(!available.length){end('Has conquistado los seis quesitos');return}
 cancelWheelAnimation();
 spinning=true;
 const token=wheelToken;
 const selected=available[Math.floor(Math.random()*available.length)];
 const startAngle=wheelRotation;
 const current=((startAngle%360)+360)%360;
 const target=(360-(selected+0.5)*60+360)%360;
 const offset=(target-current+360)%360;
 const finishAngle=startAngle+(4+Math.floor(Math.random()*2))*360+offset;
 const duration=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?120:2100;
 const btn=root.querySelector('[data-solo="spin"]');
 const status=root.querySelector('#soloSpinStatus');
 if(btn){btn.disabled=true;btn.textContent='GIRANDO…'}
 if(status){status.classList.add('spinning');status.textContent='La ruleta está eligiendo una categoría…'}
 // Este primer pulso se solicita directamente desde el toque del jugador.
 soloVibrate('tap');
 let started=null,lastPulse=-Infinity,lastSection=Math.floor((startAngle+30)/60);
 function frame(now){
  if(token!==wheelToken||!state||root.hidden||state.stage!=='wheel')return;
  if(started===null)started=now;
  const t=Math.min(1,(now-started)/duration);
  const eased=1-Math.pow(1-t,3.4);
  wheelRotation=startAngle+(finishAngle-startAngle)*eased;
  paintWheel(wheelRotation);
  // Pulsos breves al pasar a otro sector, con mayor separación al frenar.
  const section=Math.floor((wheelRotation+30)/60);
  if(section!==lastSection&&now-lastPulse>=130+240*t*t&&t<0.97){
   soloVibrate('spin');
   lastPulse=now;
  }
  lastSection=section;
  if(t<1){wheelFrame=requestAnimationFrame(frame);return}
  wheelFrame=0;wheelRotation=finishAngle;paintWheel(wheelRotation);
  stopWheelVibration();soloVibrate('stop');
  if(status){status.classList.remove('spinning');status.textContent=icons[selected]+' '+names[selected]+' · ¡categoría elegida!'}
  landingTimer=setTimeout(()=>{
   landingTimer=0;
   if(token!==wheelToken||root.hidden||!state||state.stage!=='wheel')return;
   spinning=false;state.cat=selected;state.risk=false;state.flashActive=false;state.bomb=Math.random()<.12;
   state.stage=state.bomb?'question':state.lives>1&&Math.random()<(state.mode==='sprint'?.27:.18)?'offer':'question';
    state.offerKind=state.stage==='offer'&&state.mode==='sprint'&&Math.random()<.55?'flash':'risk';
   if(state.stage==='question')startQuestion();
   else{save();render()}
  },380);
 }
 wheelFrame=requestAnimationFrame(frame);
}
function grade(answer,expired=false){
 if(!state||state.stage!=='question')return;
 stopTimer();
 const q=playerQuestion();
 if(!q)return;
 const typed=String(answer??'').trim();
 const surpriseMatch=window.TRIVIA_SURPRISE_MATCH?.(typed,q);
 const correct=!expired&&!!typed&&(surpriseMatch==null?!!window.TRIVIA_MATCH?.(typed,q):surpriseMatch);
 const beforeFx={lives:state.lives,shields:state.shields,stars:state.stars,points:state.points,streak:state.streak};
 state.lastCorrect=correct;
 state.lastQText=q[2];
 state.lastQDifficulty=q[1];
 state.lastQSpecial=!!q[8]?.surprise;
 state.lastQIntruder=q[8]?.variant==='intruso'||q[8]?.variant==='asociacion-falsa';
 state.lastAnswer=q[3];
 state.lastUserAnswer=typed;
 state.lastExpired=!!expired;
 state.lastMessage='';
 if(correct){
  const oldProgress=Number(state.correct||0);
  state.realCorrect=(Number.isFinite(Number(state.realCorrect))?Number(state.realCorrect):Math.max(0,oldProgress-Number(state.bonusCorrect||0)))+1;
  state.streak++;state.bestStreak=Math.max(state.streak,state.bestStreak);
  state.correct=oldProgress+1;
  state.lastProgressBonus=0;
  // Cada 3 respuestas consecutivas suman dos avances extra en Desafío 15.
  if(state.mode==='sprint'&&state.streak%3===0){
   state.lastProgressBonus=Math.max(0,Math.min(2,Number(state.goal)-state.correct));
   state.correct+=state.lastProgressBonus;
   state.bonusCorrect=Number(state.bonusCorrect||0)+state.lastProgressBonus;
  }
  if(state.mode==='sprint')state.correct=Math.min(state.goal,state.correct);
  const eventAdvance=state.mode==='sprint'&&(state.risk||state.flashActive)?
   Math.max(0,Math.min(1,Number(state.goal)-state.correct)):0;
  if(eventAdvance){
   state.correct+=eventAdvance;
   state.bonusCorrect=Number(state.bonusCorrect||0)+eventAdvance;
  }
  const bonus=(state.risk||q[8]?.surprise||state.bomb)?2:1;
  const fire=state.streak>=3?2:1;
  const gain=(q[8]?.surprise?500+Math.min(100,state.streak*10):(q[1]==='dificil'?150:100)*bonus+Math.min(100,state.streak*10))*fire+(state.bomb?200:0);
  const grossGain=gain+(state.flashActive?350:0);
  const hintPenalty=Math.min(grossGain,soloHintPenalty());
  const netGain=grossGain-hintPenalty;
  state.lastHintPenalty=hintPenalty;
  state.points+=netGain;
  if(state.mode==='classic'){state.pips[state.cat]=Math.min(3,state.pips[state.cat]+bonus);state.stars=state.pips.filter(n=>n===3).length}
  const messages=['+'+netGain+' puntos'+(state.risk||q[8]?.surprise||state.bomb?' y avance doble':'')+(fire===2?' · 🔥 RACHA x2':'')];
  if(hintPenalty)messages.push('💡 '+soloHintCount()+' pista'+(soloHintCount()===1?'':'s')+': −'+hintPenalty+' puntos (premio antes de pistas: '+grossGain+')');
  if(state.lastProgressBonus)messages.push('🔥 +'+state.lastProgressBonus+' aciertos extra por 3 seguidas');
  if(eventAdvance)messages.push('⚡ +1 avance por '+(state.flashActive?'ronda relámpago':'doble o nada'));
  if(state.flashActive)messages.push('⏱️ +350 puntos por acertar en 25 segundos');
  if(state.streak%3===0&&state.shields<2){state.shields++;messages.push('🛡️ Recuperas un escudo por 3 aciertos seguidos')}
  if(state.rescueActive){state.lives=Math.min(soloMaxLives(),state.lives+2);messages.push('🆘 Rescate superado: recuperas 2 vidas')}
  if(state.realCorrect%3===0&&state.lives<soloMaxLives()){state.lives++;messages.push('❤️ Recuperas 1 vida por 3 aciertos acumulados')}
  if(state.streak%10===0&&state.lives<soloMaxLives()){state.lives++;messages.push('❤️ Recuperas 1 vida por 10 aciertos seguidos')}
  state.lastMessage=messages.join(' · ')+'.';
  if(state.streak>=5)soloMedal('streak5','Cinco aciertos seguidos');
  if(state.realCorrect>=20)soloMedal('correct20','Veinte respuestas acertadas');
  if(state.realCorrect>=50)soloMedal('correct50','Cincuenta respuestas acertadas');
 }else{
  state.lastProgressBonus=0;
  state.lastHintPenalty=0;
  if(state.rescueActive){
   state.streak=0;
   state.lastMessage=(expired?'Se ha agotado el tiempo. ':'')+'No has superado el rescate. No quedan vidas.';
  }else{
   // La bomba da puntos extra al acertar, pero ya no quita dos vidas por sorpresa.
   const penalty=1+Number(!!state.risk);
   const shielded=state.shields>0?1:0;
   const livesLost=Math.min(state.lives,Math.max(0,penalty-shielded));
   if(shielded)state.shields--;
   state.lives=Math.max(0,state.lives-livesLost);state.streak=0;
   const cause=state.risk?' (penalización del reto voluntario)':'';
   state.lastMessage=(expired?'Se ha agotado el tiempo. ':'')+(shielded?'🛡️ Un escudo ha absorbido una penalización. ':'')+
    (livesLost===0?'No has perdido ninguna vida.':'Has perdido '+livesLost+' vida'+(livesLost===1?'':'s')+cause+'.')+
    (state.lives===0?' No te quedan vidas.':' Te quedan '+state.lives+' vida'+(state.lives===1?'':'s')+'.');
  }
 }
 settlePot(correct);state.picked=false;
 state.lastWasRescue=!!state.rescueActive;
 state.rescueActive=false;
 state.flashActive=false;
 const events=[];
 const add=(kind,type,symbol,title,short,description)=>events.push({kind,type,symbol,title,short,description});
 if(state.lastProgressBonus>0)add('streak-bonus','round','🔥','¡RACHA PREMIADA!','+'+state.lastProgressBonus+' aciertos extra','Tres respuestas seguidas aportan dos avances extra');
 if(state.shields<beforeFx.shields)add('shield-use','shieldUsed','🛡️','ESCUDO UTILIZADO','−1 escudo utilizado','Ha bloqueado una penalización');
 if(state.lives<beforeFx.lives)add('life-loss','life','💔','VIDA PERDIDA','−'+(beforeFx.lives-state.lives)+' vida'+(beforeFx.lives-state.lives===1?'':'s'),state.lives+' vidas restantes');
 if(state.shields>beforeFx.shields)add('shield-gain','shield','🛡️','ESCUDO RECUPERADO','+1 escudo recuperado',state.shields+' de 2 escudos disponibles');
 if(state.lives>beforeFx.lives)add('life-gain','lifeEarned','❤️','VIDA RECUPERADA','+1 vida recuperada',state.lives+' vidas disponibles');
 if(state.stars>beforeFx.stars)add('crown-gain','crown','👑','¡CORONA CONSEGUIDA!','+1 corona',state.stars+' de 6 categorías conquistadas');
 state.lastEffects=events;
 state.lastChange={livesBefore:beforeFx.lives,shieldsBefore:beforeFx.shields,streakBefore:beforeFx.streak};
 state.stage='result';state.risk=false;state.bomb=false;
 save();render();
 if(state.lives<beforeFx.lives)soloVibrate('life');
 else if(state.shields<beforeFx.shields)soloVibrate('shieldUse');
 else if(state.lives>beforeFx.lives)soloVibrate('lifeGain');
 else if(state.shields>beforeFx.shields)soloVibrate('shield');
 else if(state.stars>beforeFx.stars)soloVibrate('crown');
 else soloVibrate(correct?(state.streak>=3?'streak':'correct'):'wrong');
 if(window.TRIVIA_FX){
  if(events.length){
   if(window.TRIVIA_FX.play)window.TRIVIA_FX.play(events);
   else {const event=events[0];window.TRIVIA_FX.show(event.type,event.symbol,event.title,event.description)}
  }else if(correct)window.TRIVIA_FX.show('right',q[8]?.surprise?'🎁':state.streak>1?'🔥':'✨',q[8]?.surprise?'¡SORPRESA ACERTADA!':state.streak>1?'¡RACHA DE '+state.streak+'!':'¡ACERTASTE!','+'+(state.points-beforeFx.points)+' puntos');
  else window.TRIVIA_FX.show('wrong','✕',expired?'TIEMPO AGOTADO':'RESPUESTA INCORRECTA','Inténtalo en la siguiente');
 }
}
function end(message){stopTimer();state.endReason=message;state.stage='finished';state.newRecord=state.points>Number(soloRecords()[state.mode]?.points||0);saveSoloRecord();save();render();soloVibrate(state.lives&&state.mode==='classic'&&state.stars===6?'win':'gameover');window.TRIVIA_FX?.show(state.lives&&state.mode==='classic'&&state.stars===6?'win':'end',state.lives&&state.mode==='classic'&&state.stars===6?'🏆':'🏁',state.lives&&state.mode==='classic'&&state.stars===6?'¡LOS SEIS QUESITOS!':'PARTIDA TERMINADA',message)}
function advance(){
 if(!state||state.stage!=='result')return;
 window.TRIVIA_FX?.cancel?.();
 if(!state.lives){end('Te has quedado sin vidas');return}
 if(state.mode==='classic'&&state.pips.every(n=>n===3)){end('¡Has conseguido los seis quesitos!');return}
 if(state.mode==='sprint'&&state.correct>=state.goal){end('¡Has conseguido 15 avances!');return}
 const checkpoint=soloPendingCheckpoint();
 if(checkpoint){state.checkpoint=checkpoint;state.stage='checkpoint';save();render();return}
 state.stage='wheel';save();render();
}
function startTimer(){
 if(!state||state.stage!=='question')return;
 tick=setInterval(()=>{
  if(root.hidden||!state||state.stage!=='question')return;
  const left=Math.max(0,state.deadline-Date.now()),secs=Math.ceil(left/1000);
  const label=root.querySelector('#soloCountdown'),bar=root.querySelector('#soloBar');
  if(label)label.textContent='⏳ '+secs+' SEGUNDOS';
  if(bar)bar.style.width=Math.min(100,Math.max(0,left/state.seconds/1000*100))+'%';
  if(left<=0)grade(root.querySelector('#soloAnswer')?.value||'',true);
 },250);
}
async function loadPhoto(){
 const q=playerQuestion(),meta=q?.[8],box=root.querySelector('#soloMedia');
 if(!box||!meta||(!meta.src&&!meta.wiki))return;
 const ticket=++mediaTicket;
 let source=meta.src;
 if(!source&&meta.wiki){
  try{const res=await fetch('https://'+(meta.lang||'es')+'.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(meta.wiki));
   if(!res.ok)throw Error('Imagen no disponible');const json=await res.json();source=json.originalimage?.source||json.thumbnail?.source}catch{if(box.isConnected)box.innerHTML='<p class="solo-note">No se ha cargado la imagen.</p><button class="solo-secondary" data-solo="mediaFail">Otra pregunta sin penalización</button>';return}
 }
 if(!source||ticket!==mediaTicket||!box.isConnected)return;
 const img=document.createElement('img');img.src=source;img.loading='eager';img.alt='Imagen para identificar';
 if(meta.fit==='cover'&&Number(meta.zoom)>1){const div=document.createElement('div');div.className='solo-crop';const zoom=Math.min(4,Math.max(1.1,Number(meta.zoom)));div.style.setProperty('--z',zoom);div.style.setProperty('--pos',meta.position||'center center');div.appendChild(img);box.appendChild(div)}
 else{img.className='solo-media';box.appendChild(img)}
}
function swapQuestion(){
 if(!state||state.stage!=='question')return;
 const free=Number(state.aids.swap||0)>0;
 if(!free&&state.points<500)return;
 if(free)state.aids.swap--;else state.points-=500;
 soloVibrate('swap');
 // Conservar la pregunta descartada en used impide que vuelva a salir.
 state.asked=Math.max(0,state.asked-1);
 startQuestion();
}
root.addEventListener('click',e=>{
 const btn=e.target.closest('[data-solo]');if(!btn||btn.disabled)return;
 const cmd=btn.dataset.solo;
 if(cmd==='close')return close();
 if(cmd==='haptics'){
  hapticsOn=!hapticsOn;
  try{localStorage.setItem(HAPTIC_KEY,hapticsOn?'on':'off')}catch{}
  if(hapticsOn)soloVibrate('tap');else stopWheelVibration();
  const toggle=root.querySelector('[data-solo="haptics"]');
  if(toggle){toggle.setAttribute('aria-pressed',hapticsOn?'true':'false');toggle.innerHTML=(hapticsOn?'📳':'🔕')+' <span>Vibración</span>';}
  const info=root.querySelector('#soloHapticsMessage');
  if(info){
   info.innerHTML=(hapticsOn?'La vibración está activada.':'La vibración está desactivada.')+' <button type="button" data-solo="testHaptics" '+(hapticsOn?'':'disabled')+'>Probar vibración</button>';
  }
  return;
 }
 if(cmd==='testHaptics'){
  const ok=soloVibrate('test');
  const info=root.querySelector('#soloHapticsMessage');
  if(info)info.textContent=ok?'Vibración solicitada. Si no la notas, revisa los ajustes de respuesta táctil del móvil.':'Este navegador o dispositivo ha rechazado la vibración.';
  return;
 }
 if(cmd==='classic'||cmd==='sprint'||cmd==='survival'){chosenLevel=root.querySelector('#soloDifficulty')?.value||chosenLevel;chosenMode=cmd;render();return}
 if(cmd==='crownInfo'){
  if(state.mode!=='classic')return;
  const current=root.querySelector('#soloCrownDetails');
  if(current){current.remove();return}
  const lines=names.map((name,i)=>'<div class="solo-crown-line"><span>'+icons[i]+' '+htmlEscape(name)+'</span><strong>'+state.pips[i]+'/3 '+(state.pips[i]===3?'👑':'')+'</strong></div>').join('');
  const panel=document.createElement('div');
  panel.id='soloCrownDetails';panel.className='solo-crown-details';
  panel.innerHTML='<strong class="solo-crown-heading">👑 Progreso de Conquista</strong><p>Completa tres avances en cada categoría para conseguir su corona. Reúne las seis.</p>'+lines+'<button type="button" class="solo-secondary" data-solo="crownInfo">CERRAR</button>';
  root.appendChild(panel);
  return;
 }
 if(cmd==='start'||cmd==='again'){
  chosenLevel=root.querySelector('#soloDifficulty')?.value||chosenLevel;
  cancelWheelAnimation();wheelRotation=0;
  state={v:2,mode:chosenMode,diff:chosenLevel,points:0,lives:soloMaxLives(chosenMode),streak:0,bestStreak:0,shields:0,aids:{hint:3,swap:2,shield:1},correct:0,realCorrect:0,bonusCorrect:0,asked:0,goal:15,stars:0,pips:[0,0,0,0,0,0],used:[],surpriseSeen:false,rescueUsed:false,rescueActive:false,checkpointsClaimed:[],checkpoint:0,offerKind:'risk',flashActive:false,stage:'wheel',risk:false,bomb:false,medals:[],cat:0,qid:-1};
  save();render();return;
 }
 if(!state)return; 
 if(cmd==='modes'&&state.stage==='finished'){resetSave();state=null;render();return}
 if(cmd==='bank'&&state.stage==='result'&&state.lastCorrect&&state.pot){collectPot();soloVibrate('tap');advance();return}
 if(state.stage==='wheel'&&state.pickPass&&!spinning){
  if(cmd==='keepSpin'){state.pickPass=false;save();render();return}
  if(cmd==='selectCat'){
   const cat=Number(btn.dataset.cat);
   if(!Number.isInteger(cat)||cat<0||cat>5||(state.mode==='classic'&&state.pips[cat]>=3))return;
   state.cat=cat;state.pickPass=false;state.picked=true;state.bomb=false;state.flashActive=false;state.risk=false;
   soloVibrate('tap');startQuestion();return;
  }
 }
 if(cmd==='heal'&&['wheel','result'].includes(state.stage)&&!spinning&&state.points>=SOLO_HEAL_COST&&state.lives<soloMaxLives()&&!(state.stage==='result'&&state.lastWasRescue&&state.lives===0)){
  const prev=state.lives;
  state.points-=SOLO_HEAL_COST;
  state.lives++;
  if(state.stage==='result'){
   state.lastChange={livesBefore:prev,shieldsBefore:state.shields,streakBefore:state.streak};
   state.lastEffects=[{kind:'life-gain',type:'lifeEarned',symbol:'❤️',title:'VIDA RECUPERADA',short:'+1 vida (−1000 puntos)',description:state.lives+' vidas disponibles'}];
   state.lastMessage=String(state.lastMessage||'').replace(/ No te quedan vidas\./,'').replace(/ Te quedan \d+ vidas?\./,'')+' ❤️ Canjeados 1000 puntos por 1 vida. Ahora tienes '+state.lives+'.';
  }
  save();render();soloVibrate('lifeGain');
  window.TRIVIA_FX?.show('lifeEarned','❤️','VIDA RECUPERADA','−1000 puntos · '+state.lives+' vidas disponibles');
  return;
 }
 if(cmd==='rescue'&&state.stage==='result'&&state.lives===0&&!state.rescueUsed){
  window.TRIVIA_FX?.cancel?.();
  state.rescueUsed=true;state.rescueActive=true;state.risk=false;state.bomb=false;
  startQuestion();
  return;
 }
 if(cmd.startsWith('checkpoint')&&state.stage==='checkpoint'&&state.mode==='sprint'){
  const milestone=Number(state.checkpoint||soloPendingCheckpoint());
  if(![5,10].includes(milestone)||state.correct<milestone||(state.checkpointsClaimed||[]).includes(milestone))return;
  if(cmd==='checkpointLife'&&state.lives>=soloMaxLives())return;
  if(!['checkpointLife','checkpointShield','checkpointPoints'].includes(cmd))return;
  (state.checkpointsClaimed??=[]).push(milestone);
  if(cmd==='checkpointLife')state.lives=Math.min(soloMaxLives(),state.lives+1);
  if(cmd==='checkpointShield'){
   if(state.shields>=2)state.aids.hint=(state.aids.hint||0)+2;
   else {state.shields++;state.aids.hint=(state.aids.hint||0)+1}
  }
  if(cmd==='checkpointPoints'){state.points+=350;state.aids.swap=(state.aids.swap||0)+1}
  state.checkpoint=0;state.stage='wheel';save();render();soloVibrate('lifeGain');
  window.TRIVIA_FX?.show('round','🎁','¡RECOMPENSA CONSEGUIDA!',cmd==='checkpointLife'?'+1 vida':cmd==='checkpointShield'?'Escudo y/o pistas extra':'+350 puntos y 1 cambio');
  return;
 }
 if(cmd==='spin')return spin();
 if(cmd==='risk'&&state.stage==='offer'){soloVibrate('tap');state.risk=true;state.flashActive=false;startQuestion();return}
 if(cmd==='flash'&&state.stage==='offer'&&state.mode==='sprint'&&state.offerKind==='flash'){
  soloVibrate('tap');state.risk=false;state.flashActive=true;startQuestion();return;
 }
 if(cmd==='normal'&&state.stage==='offer'){soloVibrate('tap');state.risk=false;state.flashActive=false;startQuestion();return}
 if(cmd==='next'){soloVibrate('tap');return advance()}
 if(cmd==='option'&&state.stage==='question'&&state.options?.length===4){const i=Number(btn.dataset.idx);if(Number.isInteger(i)&&i>=0&&i<4&&!state.hiddenChoices?.includes(i))grade(state.options[i]);return}
 if(cmd==='mediaFail'&&state.stage==='question'){state.used.pop();state.asked=Math.max(0,state.asked-1);startQuestion();return}
 if(cmd==='submit'){e.preventDefault();let input=root.querySelector('#soloAnswer');if(input?.value.trim())grade(input.value);return}
 if(cmd==='hint'&&canUseSoloHint()){
  soloVibrate('hint');state.aids.hint--;
  if(state.options?.length===4){
   const wrong=state.options.map((v,i)=>({v,i})).filter(x=>!window.TRIVIA_MATCH(x.v,playerQuestion())&&!state.hiddenChoices.includes(x.i));
   for(const x of wrong.slice(0,2)){state.hiddenChoices.push(x.i);const btn=root.querySelector('[data-solo="option"][data-idx="'+x.i+'"]');if(btn)btn.disabled=true}
  }else{
   const {letterIndexes,visible}=soloHintParts();
   const available=letterIndexes.filter(i=>!visible.has(i));
   // Cada pista revela el 15 % del total de letras de la solución, en orden aleatorio.
   // Los signos y espacios se muestran siempre; se reserva al menos una letra sin revelar.
   const totalLetters=letterIndexes.length;
   const stillHidden=Math.max(0,totalLetters-1-visible.size);
   const revealCount=Math.min(stillHidden,Math.max(1,Math.ceil(totalLetters*0.15)));
   for(let i=0;i<revealCount;i++){
    const pos=Math.floor(Math.random()*available.length);
    const next=available.splice(pos,1)[0];
    (state.hintPositions??=[]).push(next);
   }
   if(revealCount)state.hintUses=(state.hintUses||0)+1;
  }
  save();
  const hint=root.querySelector('#soloHint');
  if(hint)hint.textContent=soloHintText();
  const b=root.querySelector('[data-solo="hint"]');
  if(b){b.textContent=(state.options?.length===4?'💡 50:50':'💡 Pista')+' (−50 pts) · '+state.aids.hint;b.disabled=!canUseSoloHint()}
  return;
 }
 if(cmd==='swap')return swapQuestion();
 if(cmd==='shield'&&state.stage==='question'&&state.aids.shield>0&&state.shields<2){
  soloVibrate('shield');state.aids.shield--;state.shields++;save();
  window.TRIVIA_FX?.show('shield','🛡️','ESCUDO ACTIVADO','+1 escudo: tu próximo fallo estará protegido');
  const chip=root.querySelector('[data-solo-stat="shields"]');
  if(chip){chip.textContent='🛡️ '+state.shields+' escudos';chip.setAttribute('aria-label',state.shields+' escudos disponibles');chip.classList.remove('solo-shield-gain');void chip.offsetWidth;chip.classList.add('solo-shield-gain')}
  const b=root.querySelector('[data-solo="shield"]');if(b){b.textContent='🛡️ Escudo · '+state.aids.shield;b.disabled=state.aids.shield===0||state.shields>=2}
  const n=root.querySelector('#soloHint');if(n)n.textContent='🛡️ Escudo activado (+1). Te protegerá al fallar.';
  return;
 }
});
root.addEventListener('submit',e=>{if(e.target.id==='soloAnswerForm'){e.preventDefault();const v=root.querySelector('#soloAnswer')?.value;if(v?.trim())grade(v)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWheelVibration()});
document.getElementById('soloLaunch')?.addEventListener('click',open);
})();

(function TriviaFeedback(){
'use strict';
const style=document.createElement('style');
style.textContent="\n/* Feedback visual compartido entre solitario, ruleta y VS */\n.solo-progress{padding:10px 12px 9px;margin:10px 0 12px;border:1px solid #52688e;background:#0e1c35;border-radius:15px}\n.solo-progress-label{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:#c8dafa;font-weight:900;letter-spacing:.9px}\n.solo-progress-label strong{color:#ffe295;font-size:13px;letter-spacing:0}\n.solo-progress-track,.trivia-fx-track{height:10px;border-radius:20px;background:#0a1326;border:1px solid #52658d;overflow:hidden;position:relative}\n.solo-progress-track{margin:8px 0 4px}\n.solo-progress-track>span,.trivia-fx-track>span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#58c9d4,#a48bff,#ffd47f);box-shadow:0 0 12px #9cceff88;transition:width .7s cubic-bezier(.2,.8,.2,1)}\n.solo-progress-foot{font-size:10px;color:#a4b9db;text-align:right}\n.solo-pip.complete{animation:trivia-pip-glow 1s ease-out}\n.trivia-fx-progress{margin:7px 0 0;padding:0 4px 2px}\n.trivia-fx-caption{font-size:10px;font-weight:800;letter-spacing:.6px;color:#c9d5f0;display:flex;justify-content:space-between;margin-bottom:5px}\n.trivia-fx-track{height:8px}\n.trivia-fx-layer{position:fixed;inset:0;pointer-events:none;z-index:25000;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:16px;animation:trivia-overlay-enter .16s ease-out}\n.trivia-fx-shade{position:absolute;inset:0;background:radial-gradient(circle,#12183300 5%,#0b112350 90%);animation:trivia-overlay-fade 1.6s ease-out forwards}\n.trivia-fx-card{position:relative;isolation:isolate;min-width:min(78vw,285px);max-width:min(90vw,390px);text-align:center;border:2px solid var(--fx-color);border-radius:26px;background:linear-gradient(150deg,#263451f7,#0e1932f7);padding:20px 21px 21px;color:#fff;box-shadow:0 14px 60px #000c,0 0 45px var(--fx-glow);animation:trivia-reward-pop 1.62s ease-in-out both}\n.trivia-fx-symbol{font-size:clamp(57px,16vw,86px);line-height:1.1;display:block;margin:2px auto 8px;filter:drop-shadow(0 7px 12px var(--fx-glow));animation:trivia-symbol-bounce .8s ease-out}\n.trivia-fx-title{font-size:clamp(21px,6vw,31px);font-weight:1000;line-height:1.13;text-wrap:balance;letter-spacing:.3px}\n.trivia-fx-sub{font-size:14px;color:#dbe7ff;font-weight:650;margin-top:8px;line-height:1.25}\n.trivia-fx-layer.life .trivia-fx-card,.trivia-fx-layer.wrong .trivia-fx-card{animation:trivia-loss-pop 1.48s ease-in-out both}\n.trivia-fx-particle{position:absolute;left:50%;top:48%;width:8px;height:13px;border-radius:2px;background:var(--c);transform:translate(-50%,-50%);animation:trivia-confetti var(--t) cubic-bezier(.17,.65,.36,1) both;animation-delay:var(--delay)}\n.trivia-fx-layer.life .trivia-fx-symbol{animation:trivia-broken-heart .65s ease-out}\n.trivia-fx-layer.shield .trivia-fx-symbol{animation:trivia-shield-shine .8s ease-out}\n.trivia-fx-layer.crown .trivia-fx-symbol,.trivia-fx-layer.win .trivia-fx-symbol{animation:trivia-crown-rise .85s cubic-bezier(.1,.7,.2,1)}\n@keyframes trivia-overlay-enter{from{opacity:0}to{opacity:1}}\n@keyframes trivia-overlay-fade{0%{opacity:1}90%,100%{opacity:0}}\n@keyframes trivia-reward-pop{0%{opacity:0;transform:scale(.45) translateY(30px)}17%{opacity:1;transform:scale(1.10) translateY(-5px)}27%{transform:scale(1)}72%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.9) translateY(-20px)}}\n@keyframes trivia-loss-pop{0%{opacity:0;transform:scale(1.2)}15%{opacity:1;transform:scale(.95)}22%{transform:translateX(-11px)}30%{transform:translateX(10px)}38%{transform:translateX(-7px)}48%{transform:none}80%{opacity:1}100%{opacity:0;transform:scale(.95)}}\n@keyframes trivia-symbol-bounce{0%{transform:scale(.3) rotate(-20deg)}55%{transform:scale(1.2) rotate(9deg)}100%{transform:none}}\n@keyframes trivia-broken-heart{0%{transform:scale(1.3)}45%{transform:scale(.87) rotate(-17deg)}100%{transform:scale(1) rotate(0)}}\n@keyframes trivia-shield-shine{0%{transform:scale(.5) rotate(-17deg);filter:brightness(3)}60%{transform:scale(1.22) rotate(8deg)}100%{transform:scale(1)}}\n@keyframes trivia-crown-rise{0%{transform:translateY(50px) rotate(-15deg) scale(.5)}65%{transform:translateY(-12px) scale(1.2)}100%{transform:translateY(0) scale(1)}}\n@keyframes trivia-confetti{0%{opacity:1;transform:translate(-50%,-50%) rotate(0)}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(var(--rot))}}\n@keyframes trivia-pip-glow{0%{filter:brightness(1)}35%{filter:brightness(1.9)}100%{filter:brightness(1)}}\n@media(prefers-reduced-motion:reduce){.trivia-fx-card,.trivia-fx-symbol,.trivia-fx-particle,.trivia-fx-shade,.solo-pip.complete{animation:none!important}.trivia-fx-layer{animation:none}.solo-progress-track>span,.trivia-fx-track>span{transition:none!important}}\n";
style.textContent+=' #players .trivia-fx-progress{margin:4px 0 0;padding:0} #players .trivia-fx-caption{font-size:9px;margin-bottom:2px} #players .trivia-fx-track{height:5px}';
style.textContent += "\n.trivia-fx-layer.shieldUsed .trivia-fx-card{animation:trivia-loss-pop 1.48s ease-in-out both}\n.trivia-fx-layer.shieldUsed .trivia-fx-symbol{animation:trivia-shield-break .7s ease-out both}\n.trivia-fx-layer.lifeEarned .trivia-fx-symbol{animation:trivia-heart-revive .85s cubic-bezier(.12,.72,.2,1) both}\n@keyframes trivia-shield-break{0%{transform:scale(1.25);filter:brightness(2)}44%{transform:scale(.89) rotate(-20deg);opacity:.7}100%{transform:scale(1) rotate(0);opacity:1}}\n@keyframes trivia-heart-revive{0%{transform:translateY(36px) scale(.4);opacity:.3}50%{transform:translateY(-12px) scale(1.35);opacity:1}100%{transform:none;opacity:1}}\n@media(prefers-reduced-motion:reduce){.trivia-fx-layer.shieldUsed .trivia-fx-card,.trivia-fx-layer.shieldUsed .trivia-fx-symbol,.trivia-fx-layer.lifeEarned .trivia-fx-symbol{animation:none!important}}\n";
document.head.appendChild(style);
const colors={shield:['#6edcf1','#6edcf155'],crown:['#ffd676','#ffcf535c'],win:['#ffd676','#ffcf535c'],life:['#ff788d','#f756775b'],lifeEarned:['#82f3c6','#5ee5ac7a'],shieldUsed:['#f5b774','#f5b77470'],wrong:['#ff788d','#f756775b'],right:['#67ecc0','#67ecc05b'],round:['#a99aff','#aa99ff50'],end:['#a5b8dd','#9dabdd45']};
let cleanup=0,notificationToken=0;
function show(type,symbol,title,description){
 const tone=colors[type]||colors.round;
 if(cleanup)clearTimeout(cleanup);
 document.querySelectorAll('.trivia-fx-layer').forEach(e=>e.remove());
 const layer=document.createElement('div');
 layer.className='trivia-fx-layer '+type;
 layer.setAttribute('aria-hidden','true');
 layer.style.setProperty('--fx-color',tone[0]);layer.style.setProperty('--fx-glow',tone[1]);
 const shade=document.createElement('div');shade.className='trivia-fx-shade';layer.append(shade);
 const card=document.createElement('div');card.className='trivia-fx-card';
 for(const [cls,content] of [['trivia-fx-symbol',symbol],['trivia-fx-title',title],['trivia-fx-sub',description||'']]){
  const node=document.createElement('div');node.className=cls;node.textContent=content;card.append(node);
 }
 layer.append(card);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&['crown','shield','lifeEarned','win','right','round'].includes(type)){
  for(let i=0;i<30;i++){
   const particle=document.createElement('i');particle.className='trivia-fx-particle';
   const angle=Math.PI*2*i/30,spread=70+Math.random()*Math.min(200,innerWidth*.28);
   particle.style.setProperty('--c',['#ffd775','#78efc1','#aa9aff','#fff1ba'][i%4]);
   particle.style.setProperty('--dx',Math.cos(angle)*spread+'px');
   particle.style.setProperty('--dy',(Math.sin(angle)*spread+150)+'px');
   particle.style.setProperty('--rot',(Math.random()*960-480)+'deg');
   particle.style.setProperty('--t',(1.1+Math.random()*.65)+'s');
   particle.style.setProperty('--delay',(Math.random()*.16)+'s');
   layer.append(particle);
  }
 }
 document.body.appendChild(layer);
 const token=++notificationToken;
 cleanup=setTimeout(()=>{if(token===notificationToken)layer.remove();cleanup=0},1800);
}
let sequenceTimers=[];
function cancel(){
 sequenceTimers.forEach(clearTimeout);sequenceTimers=[];
 if(cleanup){clearTimeout(cleanup);cleanup=0}
 document.querySelectorAll('.trivia-fx-layer').forEach(el=>el.remove());
}
function play(events){
 cancel();
 const items=Array.isArray(events)?events.filter(Boolean):[];
 items.forEach((event,i)=>{
  const display=()=>show(event.type,event.symbol,event.title,event.description);
  if(i===0)display();
  else sequenceTimers.push(setTimeout(display,i*1700));
 });
}
window.TRIVIA_FX={show,play,cancel};
const progress=(value,max,label)=>{
 const n=Math.max(0,Math.min(max,Number(value)||0));
 return '<div class="trivia-fx-progress"><div class="trivia-fx-caption"><span>'+label+'</span><span>'+n+' / '+max+'</span></div><div class="trivia-fx-track" role="progressbar" aria-valuenow="'+n+'" aria-valuemin="0" aria-valuemax="'+max+'"><span style="width:'+(n/max*100)+'%"></span></div></div>';
};
let previousKey='',previousData=null,queued=false;
const getNumber=(text)=>Number(String(text||'').match(/\d+/)?.[0]||0);
function observeState(){
 queued=false;
 const online=document.getElementById('onlineRoot');
 const inOnline=online&&!online.hidden;
 const solo=document.getElementById('soloRoot');
 if(solo&&!solo.hidden){previousKey='';previousData=null;return}
 if(inOnline){
  const view=document.getElementById('onlineView');
  if(!view)return;
  const roomMarker=view.querySelector('.online-kicker')?.textContent||'';
  const key='online:'+roomMarker.match(/SALA\s+([A-Z0-9]{6})/)?.[1];
  const versus=!!view.querySelector('.vs-scoreboard');
  if(versus){
   const nodes=[...view.querySelectorAll('.vs-scoreboard .vs-player')];
   if(nodes.length!==2)return;
   const scores=nodes.map(n=>getNumber(n.querySelector('.vs-points')?.textContent));
   const roundText=view.querySelector('.vs-round-badge')?.textContent||'';
   const m=roundText.match(/RONDA\s+(\d+)\s*\/\s*(\d+)/i);
   if(m){
    const value=Number(m[1]),max=Number(m[2]);
    const bar=progress(Math.min(value,max),max,'RONDA ACTUAL');
    const holder=view.querySelector('.vs-round-badge');
    if(holder&&!holder.nextElementSibling?.classList.contains('trivia-fx-progress'))holder.insertAdjacentHTML('afterend',bar);
   }
   const cheeses=nodes.map(n=>getNumber(n.querySelector('.vs-cheese-score')?.textContent));
   const here=key+':vs';
   if(previousKey===here&&previousData){
    const self=nodes.findIndex(n=>n.classList.contains('self'));
    if(self>=0){
     const gain=scores[self]-(previousData.scores?.[self]||0);
     const cheeseChange=cheeses[self]-(previousData.cheeses?.[self]||0);
     if(cheeseChange>0)show('crown','🧀','¡QUESITO CONSEGUIDO!','Ahora tienes '+cheeses[self]+' quesitos');
     else if(cheeseChange<0)show('shieldUsed','🧀','¡TE HAN ROBADO UN QUESITO!','Defiéndete en la siguiente ronda');
     else if(gain<0)show('life','💥','PENALIZACIÓN DE PUNTOS',gain+' puntos en esta ronda');
     else if(gain>0)show('right','⚡','+'+gain+' PUNTOS','¡Buen resultado en el duelo!');
     else if(scores[1-self]>(previousData.scores?.[1-self]||0))show('round','⚔️','PUNTÚA TU RIVAL','La siguiente ronda puede cambiar el marcador');
    }
   }
   previousKey=here;previousData={scores,cheeses};return;
  }
  const cards=[...view.querySelectorAll('.online-players .online-player')];
  if(cards.length!==2)return;
  const scores=cards.map(n=>getNumber(n.querySelector('.score')?.textContent));
  const shields=cards.map(n=>getNumber(n.querySelector('small')?.textContent?.split('🛡️')[1]));
  cards.forEach((card,i)=>{if(!card.querySelector('.trivia-fx-progress'))card.insertAdjacentHTML('beforeend',progress(scores[i],6,'QUESITOS CONSEGUIDOS'))});
  const here=key+':roulette';
  if(previousKey===here&&previousData){
   const earned=scores.findIndex((n,i)=>n>(previousData.scores?.[i]||0));
   const lost=scores.findIndex((n,i)=>n<(previousData.scores?.[i]||0));
   if(earned>=0)show('crown','🧀','¡QUESITO CONSEGUIDO!',cards[earned].querySelector('b')?.textContent||'');
   else if(lost>=0)show('life','💔','QUESITO PERDIDO',cards[lost].querySelector('b')?.textContent||'');
   else {
    const gained=shields.findIndex((n,i)=>n>(previousData.shields?.[i]||0));
    const spent=shields.findIndex((n,i)=>n<(previousData.shields?.[i]||0));
    if(gained>=0)show('shield','🛡️','ESCUDO CONSEGUIDO','Giro protegido disponible');
    else if(spent>=0)show('shield','🛡️','ESCUDO UTILIZADO','Giro protegido');
   }
  }
  previousKey=here;previousData={scores,shields};return;
 }
 const game=document.getElementById('game');
 if(!game||game.classList.contains('hide')){previousKey='';previousData=null;return}
 const cards=[...document.querySelectorAll('#players .mini-player')];
 if(!cards.length)return;
 const scores=cards.map(n=>getNumber(n.querySelector('.number')?.textContent));
 cards.forEach((card,i)=>{
  if(!card.querySelector('.trivia-fx-progress'))card.insertAdjacentHTML('beforeend',progress(scores[i],6,'QUESITOS'));
  card.querySelectorAll('.q-dot').forEach(dot=>{
   const done=Math.max(0,Math.min(3,Number((dot.title.split(': ').pop()||'0').split('/')[0])||0));
   dot.style.background='linear-gradient(90deg,var(--cheese-color) '+(done/3*100)+'%,#2d3a56 '+(done/3*100)+'%)';
  });
 });
 const here='local:'+cards.map(n=>n.querySelector('.player-name')?.textContent).join('|');
 if(previousKey===here&&previousData){
  const earned=scores.findIndex((n,i)=>n>(previousData.scores?.[i]||0));
  const lost=scores.findIndex((n,i)=>n<(previousData.scores?.[i]||0));
  if(earned>=0)show('crown','🧀','¡QUESITO CONSEGUIDO!',cards[earned].querySelector('.player-name')?.textContent||'');
  else if(lost>=0)show('life','💔','QUESITO PERDIDO',cards[lost].querySelector('.player-name')?.textContent||'');
 }
 previousKey=here;previousData={scores};
}
const observer=new MutationObserver(()=>{
 if(queued)return;
 queued=true;
 requestAnimationFrame(observeState);
});
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
requestAnimationFrame(observeState);
})();
