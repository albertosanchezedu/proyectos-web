/* Dualito y el palé sin dueño · guion del caso (hilo de historias), v6 2-1: entran Tano y Gala (voces en docs/motor/voces/).
   Explicación en motor/GUION_PALE.md. Reglas en motor/GUION.md.
   Sin esc en una línea = la colocación sigue como estaba.
   «Qué desastre» (tirar la toalla) lo pone el motor según quien plantea el reto.
   Datos de etiquetas (no cambiar sin cambiar GUION_PALE.md):
   - Palé:            (00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703
   - Cajas de Aitana: (01)18412345678902 (11)261120 (17)270630 (10)L2706  ((11) = fabricación, señuelo)
   - Hoja de ruta: A, mercería del 21 …0172 · B, Gala, patio del 21 …0127 · C, Distrito Cero, 12 …0363
   - Bote: EAN-13 8412345678905 · Caja: ITF-14 18412345678902  */
window.CASO = {
  titulo: ['y el', 'palé sin dueño'],
  /* copiadas de panel/personajes/gente.js */ gente: {
    taf: {"nombre": "Tano", "color": "#1f4f9e", "escala": 1.269, "baja": 60, "lado": 8, "reposo": "TAF_D01_der", "poses": {"TAF_D01_der": [500, 250, 0.18, [425, 275, 100, 125]], "TAF_D02_der": [500, 250, 0.18, [450, 300, 75, 100]], "TAF_D03_der": [500, 250, 0.18, [350, 300, 125, 100]], "TAF_D04_der": [500, 250, 0.18, [400, 300, 125, 125]], "TAF_D05_der": [500, 250, 0.18, [400, 325, 125, 125]], "TAF_D06_der": [500, 250, 0.18, [400, 275, 150, 150]], "TAF_D07_der": [500, 250, 0.18, [450, 300, 75, 100]], "TAF_D08_der": [500, 250, 0.18, [400, 275, 125, 125]], "TAF_D09_der": [500, 250, 0.18, [425, 275, 100, 150]]}},
    gaf: {"nombre": "Gala", "color": "#a33a5b", "escala": 1.205, "baja": 122, "lado": -43, "reposo": "GAF_D01_der", "poses": {"GAF_D01_der": [505, 233, 0.258, [425, 275, 125, 100]], "GAF_D02_der": [505, 233, 0.258, [425, 250, 125, 125]], "GAF_D03_der": [505, 233, 0.258, [425, 250, 125, 100]], "GAF_D04_der": [505, 233, 0.258, [450, 300, 100, 75]], "GAF_D05_der": [505, 233, 0.258, [425, 275, 150, 100]]}}
  },
  fondos:{ acera:{ charla:{ ojos:.6, x:.6, z:1.3, zm:1.25 } } },
  pasos: [
    { k:'lugar', tipo:'Oficina', nombre:'Dual&Co.', fondo:'puerta' },

    { k:'charla', id:'puerta', fondo:'puerta', objetivo:'Llama a la puerta', lineas: [
      ['alb','ALB_D21_der','¿Sí? ¡Pasa, pasa, que está abierto!', {esc:{izq:'alb'}, espera:'puerta'}],
      ['alb','ALB_D23_der','¡Ah, mira! Ya ha llegado nuestro fichaje en prácticas.'],
      ['alb','ALB_D04_der','Llegas en buen momento. Aquí las mañanas tranquilas duran poco.']
    ]},

    { k:'charla', id:'llegada', fondo:'oficina', objetivo:'Conoce al equipo', lineas: [
      ['alb','ALB_D02_der','Pasa, que aquí hay alguien que no ha parado desde las siete.', {esc:{izq:'alb'}}],
      ['alb','ALB_D01_der','Dualito, ¿estás por ahí?'],
      ['dua','dn_11','¡Hola, hola! ¡Por fin llegas! Tengo la agenda a punto.', {esc:{izq:'alb', dua:'der'}}],
      ['dua','dn_09','Me sé los datos de todos los clientes. De todos.'],
      ['alb','ALB_D20_der','Y lo presume cada vez que puede. Nuestro asistente, señoras y señores.'],
      ['dua','dua_06','Por ejemplo: a las 9:15 tienes cita con Aitana.'],
      ['alb','ALB_D04_der','Aitana, la de Distrito Cero. Su tienda de ropa, aquí al lado, va lanzada.'],
      ['alb','ALB_D23_der','Quien empezó pintando sudaderas en casa… y mírala ahora.'],
      ['dua','dua_04','¡Pues ya viene! La oigo por el pasillo.'],
      ['dua','dua_05','Un momento… viene corriendo. Aitana nunca corre.'],
      ['ait','AIT_D07','¡Hola! Perdón, perdón… Un segundo, que recupero el aire.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D04','¡Anda, una cara nueva! Mejor: hoy toda ayuda es poca.'],
      ['ait','AIT_D01','Lo tengo todo controlado. Bueno, casi todo: me ha pasado algo rarísimo.'],
      ['alb','ALB_D05_der','Respira y empieza por el principio. Siempre ayuda.'],
      ['ait','AIT_D07','Hay un palé enorme en la puerta de mi tienda.'],
      ['ait','AIT_D05','¡Y yo solo pedí dos cajas de pintura para las sudaderas!'],
      ['alb','ALB_D22_der','Curioso. Los palés no llegan solos. ¿Quién lo ha traído?'],
      ['ait','AIT_D01','Tano, el repartidor. Está entregando aquí al lado y me espera para que firme.'],
      ['alb','ALB_D03_der','Pues de momento no firmes nada. Primero hay que entenderlo.'],
      ['alb','ALB_D02_der','Dualito, apúntalo todo. Los detalles pequeños son los que hablan.'],
      ['dua','dua_03','¡Apuntado! Va directo al cuaderno.'],
      ['dua','dua_06','El cuaderno del caso está aquí arriba. Tócalo y mira qué llevamos.', {esc:{dua:'izq'}, espera:'abrirCuaderno'}],
      ['dua','dua_09','Aquí están tus puntos. Cada reto que resuelvas suma.', {mira:'puntos'}],
      ['dua','dua_03','Estas son tus chispas. Las hay escondidas por ahí, y se cambian por pistas.', {mira:'chispas'}],
      ['dua','dua_05','Y estos, mis apuntes. Con cada reto escribo un poco más y al final son tuyos.', {mira:'apuntes'}],
      ['dua','dua_09','Aquí abajo tienes el sonido y la pantalla completa.', {mira:'ajustes'}],
      ['dua','dua_06','Toca la cruz o fuera para cerrarlo.', {espera:'cerrarCuaderno'}],
      ['ait','AIT_D04','Tano me ha dejado el albarán. Lo tenéis en la mesa.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['alb','ALB_D07_der','Perfecto. Échale un vistazo a todo lo que hay en la mesa.'],
      ['alb','ALB_D09_der','Si algo no cuadra, seguro que lo ves.'],
      ['dua','dua_03','¡Te acompaño! Mirar es lo que mejor se me da.']
    ]},

    { k:'investigar', id:'inv_oficina', fondo:'oficina', objetivo:'Revisa lo que trae Aitana', tutorial:true,
      guia: {
        mueve:  'Arrastra para mirar por la {lugar}. ¡Sin miedo!',
        zoom:   '¿Ves lo que he iluminado? Pellizca para acercarte.',
        zoomPC: '¿Ves lo que he iluminado? Acércate con la rueda o con dos dedos en el trackpad.',
        pista:  '¡Ahí hay algo! Tócalo y lo apunto.',
        chispa: 'Lo curioso a veces esconde una chispa. ¡Guárdalas! Con ellas desbloqueas pistas en los retos.',
        radar:  '¿Una pista se resiste? Toca el visor, abajo a la derecha. Después tarda un minuto en recargarse.',
        fin:    '¡Listo! A buscar.'
      },
      pistas: [
        { t:'La carpeta gris', d:'El albarán que trae Aitana: «Distrito Cero, 2 cajas de pintura textil».', mem:'Albarán: 2 cajas.' },
        { t:'El portátil', d:'La ficha de Distrito Cero. Último pedido: 2 cajas de pintura textil.', mem:'Pedido: 2 cajas.' },
        { t:'Las cajitas de cartón', d:'Muestras de etiquetas: la de un bote, la de una caja y la de un palé.', mem:'Muestras de etiquetas.', reto:'R1' }
      ],
      cosas: [
        { t:'La taza', d:'Café frío y sin tocar. Alguien tuvo una idea a medio sorbo.' },
        { t:'La planta', d:'Ni una hoja seca. ¿Quién la riega? Dualito jura que él no.' },
        { t:'Las telas', d:'Muestras de tela de otro cliente. Ese misterio, otro día.' },
        { t:'El patito', chispa:true, d:'Un patito de goma con cara de saber algo. ¡Escondía una chispa!' },
        { t:'La etiqueta de la cortina', chispa:true, d:'La cortina aún lleva puesta su etiqueta. ¡Y detrás, una chispa!' },
        { t:'El avión de papel', d:'Un avión hecho con un folio. Aterrizó antes de despegar.' },
        { t:'Los cojines', d:'Cojines con dibujos. Parece que te dicen «cinco minutos y ya».' },
        { t:'El cartel DUAL & CO.', d:'DUAL & CO. Bien grande. Así nadie se equivoca de puerta.' },
        { t:'La lámpara', d:'Encendida a plena luz del día. Aquí alguien trabajó hasta tarde.' },
        { t:'La caja bajo el sillón', d:'Cables viejos. Nadie sabe de qué son y nadie se atreve a tirarlos.' }
      ]
    },

    { k:'charla', id:'tras_oficina', fondo:'oficina', objetivo:'Ve a la tienda de Aitana', lineas: [
      ['ait','AIT_D02','Entonces… mi albarán dice dos cajas.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['dua','dua_06','Y en tu ficha, tu último pedido también: dos cajas.'],
      ['ait','AIT_D07','Entonces alguien se ha equivocado. ¿Pero quién? ¿Y en qué?'],
      ['alb','ALB_D03_der','Buenas preguntas. La respuesta viaja pegada al palé: su etiqueta.'],
      ['alb','ALB_D20_der','Voy con vosotros. Un palé misterioso no me lo pierdo.'],
      ['ait','AIT_D04','¡Genial! Está aquí al lado, son dos minutos.'],
      ['dua','dua_03','¡Yo también! Llevo tu ficha encima y muchísima curiosidad.'],
      ['nar',null,'Salís con Aitana hacia su tienda. Tano no tiene toda la mañana.', {boton:'Ir a la tienda'}]
    ]},

    { k:'lugar', tipo:'Acera', nombre:'Distrito Cero', fondo:'acera' },

    { k:'charla', id:'acera', fondo:'acera', objetivo:'Revisa el palé', lineas: [
      ['ait','AIT_D01','Ahí lo tenéis. Ocupa media acera.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D07','Un vecino me ha preguntado si me estoy mudando.'],
      ['alb','ALB_D04_der','Las mudanzas no llevan etiqueta. Y este palé lleva dos hojas.'],
      ['dua','dua_06','La de la izquierda es la etiqueta logística del palé.']
    ]},
    { k:'imagen', foto:'inserto_etiqueta.jpg' },
    { k:'charla', id:'acera_b', fondo:'acera', objetivo:'Revisa el palé', lineas: [
      ['ait','AIT_D02','¿Y esos números entre paréntesis? Parece un código secreto.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['alb','ALB_D04_der','Uno que cualquiera puede leer: cada paréntesis avisa de qué dato viene detrás.'],
      ['dua','dua_06','¡Me los sé! El (37) es cuántas cajas lleva.'],
      ['dua','dua_02','El (17), caducidad. Y al revés: año, mes, día.'],
      ['ait','AIT_D07','¿Al revés? ¿Y a quién se le ocurrió eso?'],
      ['alb','ALB_D02_der','A alguien muy ordenado. 270315: año 27, mes 03, día 15. En parejas.'],
      ['alb','ALB_D04_der','Antes de tocar nada, se mira todo. Adelante.'],
      ['dua','dua_03','¡Y fíjate en todo lo que te parezca curioso!']
    ]},

    { k:'investigar', id:'inv_acera', fondo:'acera', objetivo:'Revisa el palé',
      pistas: [
        { t:'La hoja de la izquierda', d:'La etiqueta logística del palé, llena de números entre paréntesis.', mem:'Etiqueta GS1-128 del palé.', reto:'R2' },
        { t:'La hoja de la derecha', d:'«Entregar en el número 21». Distrito Cero es el 12.', mem:'El palé va al número 21.' },
        { t:'Las cajas de abajo', d:'Dos cajas con la esquina aplastada.', mem:'Hay cajas dañadas.' },
        { t:'La caja abierta', d:'Botes de pintura textil, iguales a los que pidió Aitana.', mem:'Misma pintura que la de Aitana.' }
      ],
      cosas: [
        { t:'El olivo', d:'Aitana lo riega cada mañana. Y dicen los vecinos que le habla.' },
        { t:'La sudadera amarilla', d:'Pintada a mano por Aitana. No hay otra igual, y se nota.' },
        { t:'Las zapatillas', d:'Zapatillas pintadas. Seguro que justo de tu número no quedan.' },
        { t:'El muñeco de la maceta', chispa:true, d:'Un muñequito vigila la maceta. ¡Y guardaba una chispa!' },
        { t:'La polaroid de la maceta', chispa:true, d:'El día que abrió la tienda. Aitana sale nerviosísima. ¡Y detrás, una chispa!' },
        { t:'La boca de metro', d:'Por aquí pasa muchísima gente. Y nadie ha visto nada, claro.' },
        { t:'El cartel DISTRITO CERO', d:'DISTRITO CERO, con su estrella naranja. Se ve desde lejos.' },
        { t:'La puerta de la tienda', d:'Cerrada. Con el palé delante, tampoco podría entrar nadie.' }
      ]
    },

    { k:'charla', id:'tras_acera', fondo:'acera', objetivo:'Habla con Tano', lineas: [
      ['ait','AIT_D02','Y la otra hoja dice «número 21». Mi tienda es el 12.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['alb','ALB_D22_der','El 12 y el 21: las mismas cifras, al revés. Y mira quién viene.'],
      ['taf','TAF_D03_der','¡Voy, voy! ¿Firmamos, niña? Me quedan veinte entregas.', {esc:{izq:'taf', dua:'conDer', der:'ait'}}],
      ['ait','AIT_D09','No firmo, Tano. Esto no es mío. ¿Por qué lo has dejado aquí?'],
      ['taf','TAF_D02_der','Por dos cosas. Primero: es pintura, y vos pintás ropa. Segundo: Francia.'],
      ['ait','AIT_D02','¿Francia? ¿Qué tiene que ver Francia?'],
      ['taf','TAF_D08_der','Nada, niña. Un chiste de cuando ganamos el Mundial.', {piensa:'Y acá ni se acuerdan.'}],
      ['ait','AIT_D04','Ya. Pues aquí vienen 48 cajas. Y mira qué número pone.'],
      ['taf','TAF_D05_der','A ver… Veintiuno. ¡Y yo leí doce! ¡Qué boludo!'],
      ['taf','TAF_D04_der','Uy. En el 21 entrego dos palés. ¡Y son iguales, che!'],
      ['ait','AIT_D05','¿Iguales? ¿Y cómo sabemos cuál es este?']
    ]},
    { k:'reto', reto:'R3' },

    { k:'charla', id:'resolucion', fondo:'acera', objetivo:'Devuelve el palé', lineas: [
      ['taf','TAF_D06_der','¡La B! Es para Gala, en el patio del 21. Gracias, pibe.', {pos:{ait:'AIT_D04'}, esc:{izq:'taf', dua:'conDer', der:'ait'}}],
      ['taf','TAF_D09_der','Casi se lo dejo a la mercería. Cuarenta y ocho cajas de pintura.'],
      ['gaf','GAF_D04_der','Hola, cariño. ¿Habéis visto un palé? El mío no llega.', {esc:{izq:'gaf', dua:'conDer', der:'ait'}}],
      ['ait','AIT_D03','¡Gala! ¡Es este! Pero si tú das clases de acuarela…'],
      ['gaf','GAF_D02_der','Es para el sábado: pintamos trescientas camisetas con todo el barrio.'],
      ['gaf','GAF_D03_der','Y mira qué cajitas. ¡Son monísimas!'],
      ['ait','AIT_D06','Pues todas tuyas. En mi tienda no cabían ni de pie.'],
      ['gaf','GAF_D01_der','La primera camiseta la pintas tú, cariño. Como tus sudaderas.'],
      ['ait','AIT_D08','¿De verdad? ¡El sábado estoy allí!'],
      ['dua','dua_03','¡Apuntado! Sábado, patio del 21 y trescientas camisetas.'],
      ['gaf','GAF_D05_der','Y nada, eso. Voy abriendo el patio. Un beso, chao.'],
      ['taf','TAF_D01_der','Dale. Y ahora lo tuyo de verdad, niña: tus dos cajas.', {esc:{izq:'taf', dua:'conDer', der:'ait'}}],
      ['ait','AIT_D03','¡Por fin! Esta vez lo reviso antes de firmar.']
    ]},
    { k:'reto', reto:'R4' },

    { k:'charla', id:'vuelta', fondo:'acera', objetivo:'Vuelve a la oficina', lineas: [
      ['ait','AIT_D04','Dos cajas y en fecha. Ahora sí: firmado.', {esc:{izq:'taf', dua:'conDer', der:'ait'}}],
      ['taf','TAF_D06_der','Divino. Desde hoy, primero leo la etiqueta. ¿Viste? Aprendo.'],
      ['taf','TAF_D03_der','Me voy al patio y apunto las cajas golpeadas. Diecinueve entregas. ¡Chau!'],
      ['alb','ALB_D07_der','Pues misión cumplida. ¿Volvemos a tu cita?', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D08','Sí. ¡Y ahora tengo muchísimo que contaros!'],
      ['nar',null,'El palé se va al patio del 21, y las pinturas, a la tienda.', {boton:'Volver a la oficina'}]
    ]},

    { k:'lugar', tipo:'Oficina', nombre:'Dual&Co.', fondo:'oficina' },

    { k:'charla', id:'final', fondo:'oficina', objetivo:'Cierra el caso', lineas: [
      ['alb','ALB_D06_der','Bueno. Una mañana entretenida.', {pos:{ait:'AIT_D04'}, esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D04','Un palé que no era mío… ni de nadie, hasta que leímos la etiqueta.'],
      ['dua','dua_06','Su SSCC, su matrícula, lo llevó hasta Gala.'],
      ['ait','AIT_D06','Y yo casi firmo 48 cajas sin mirar.'],
      ['alb','ALB_D03_der','Casi. Un albarán no se firma sin comprobar lo que llega.'],
      ['alb','ALB_D23_der','Y todo por fijarse en unos números que nadie miraba. Buen trabajo.'],
      ['ait','AIT_D08','La próxima vez lo tendré controlado. Y si no, ya sé dónde estáis.'],
      ['dua','dn_09','Lo he guardado todo. ¡Hasta lo de Francia!']
    ]},

    { k:'cierre', lineas: ['Un palé sin dueño.', 'Una etiqueta que nadie había leído.', 'Y alguien nuevo que supo leerla.'] },

    { k:'charla', id:'gancho', fondo:'oficina', objetivo:'Cierra el caso', lineas: [
      ['dua','dua_04','¿Dual&Co.? ¡Hola, Tano! ¿Una caja sin etiqueta?', {esc:{dua:'izq'}}],
      ['dua','dua_02','Tranquilo. De esto ya me encargo yo.']
    ]},

    { k:'final' }
  ],

  /* la hoja de apuntes que escribe Dualito: un apartado por reto. Si cambias algo, npm run apuntes rehace el PDF */
  apuntes: { titulo:'Las marcas del palé.', autor:'Alberto Sánchez Cabanillas', cargo:'Docente de Comercio y Marketing', licencia:'CC BY-NC-ND 4.0', pdf:'apuntes.pdf', apartados: [
    { reto:'R1', t:'Una etiqueta por tamaño', h:'<p>Cada tamaño lleva su propio <mark>código de barras</mark>.</p><table><tr><th>Qué es</th><th>Etiqueta</th><th>Cómo se reconoce</th></tr><tr><td>Unidad</td><td>EAN-13</td><td>13 cifras</td></tr><tr><td>Caja</td><td>ITF-14</td><td>14 cifras y un marco grueso</td></tr><tr><td>Palé</td><td>GS1-128</td><td>Datos entre paréntesis</td></tr></table>' },
    { reto:'R2', t:'Los datos del palé', h:'<p>En la GS1-128, cada dato va <b>detrás de un número entre paréntesis</b>.</p><table><tr><th>Número</th><th>Qué dice</th></tr><tr><td>(00)</td><td>SSCC: la matrícula del palé</td></tr><tr><td>(37)</td><td>Cuántas cajas trae</td></tr><tr><td>(17)</td><td>Caducidad: año, mes y día</td></tr></table>' },
    { reto:'R3', t:'La matrícula del palé', h:'<p>El <b>SSCC</b> va detrás del (00). <mark>No hay dos iguales</mark>, así que dice de qué entrega es cada palé.</p><p class="rec"><i>Recuerda:</i> se compara cifra a cifra, hasta la última.</p>' },
    { reto:'R4', t:'Antes de firmar', h:'<p>Se comparan la etiqueta y el <b>albarán</b>: la cantidad y la caducidad. <mark>Si algo no coincide, no se firma.</mark></p><p class="rec ca"><i>En el caso</i>El (37) decía 48 cajas y el albarán, 2: no se firmó. El segundo envío traía 2 cajas en fecha: se firmó.</p>' }
  ]},
  retos: {
    R1: { n:1, nombre:'Una etiqueta para cada cosa', puntos:25, quien:'alb', toalla:'Menos mal que Dualito sabía resolverlo.',
      charla: [
        ['alb','ALB_D22_der','¡Ah, mis muestras de etiquetas! Sabía que servirían algún día.'],
        ['alb','ALB_D04_der','Mira: un bote, una caja y un palé. Cada uno lleva la suya.'],
        ['ait','AIT_D02','¿Y cómo sé cuál es la de un palé? Yo solo veo rayas.'],
        ['alb','ALB_D02_der','Vamos a averiguarlo. Rayas, números, bordes… ¿en qué se diferencian?']
      ],
      partes: [
        { tipo:'elegir', tab:'El palé', q:'¿Cuál es la etiqueta de un palé?', ok:2, ops:[
          { cod:'ean13', cab:['Etiqueta de','EAN-13'], tit:'Un bote', hr:'8412345678905' },
          { cod:'itf14', cab:['Etiqueta de','ITF-14'], tit:'Una caja', hr:'18412345678902' },
          { cod:'gs1',   cab:['Etiqueta de','GS1-128'], tit:'Un palé', hr:'(00)384123450000000127' }
        ]},
        { tipo:'elegir', tab:'La caja', q:'¿Y cuál lleva cada caja de botes?', ok:1, ops:[
          { cod:'ean13', cab:['Etiqueta de','EAN-13'], tit:'Un bote', hr:'8412345678905' },
          { cod:'itf14', cab:['Etiqueta de','ITF-14'], tit:'Una caja', hr:'18412345678902' },
          { cod:'gs1',   cab:['Etiqueta de','GS1-128'], tit:'Un palé', hr:'(00)384123450000000127' }
        ]}
      ],
      pistas: ['La del palé lleva datos entre paréntesis.', 'La de la caja tiene un marco grueso alrededor de las barras.'],
      como: [
        ['Piensa en el tamaño', 'Un bote es una unidad. Varias van en una caja. Muchas cajas, en un palé.'],
        ['Mira el formato', 'EAN-13: 13 cifras. ITF-14: 14 cifras y un marco grueso. GS1-128: datos entre paréntesis.'],
        ['Relaciona', 'Cada tamaño tiene su código.']
      ],
      solucion: 'Palé: GS1-128. Caja: ITF-14.',
      explicacion: 'Unidad: EAN-13. Caja: ITF-14, con marco grueso. Palé: GS1-128, con datos entre paréntesis.',
      clave: ['Una etiqueta por tamaño', 'Bote: EAN-13. Caja: ITF-14. Palé: GS1-128.'],
      despues: [
        ['alb','ALB_D07_der','¡Eso es! Así se resuelven los retos.'],
        ['alb','ALB_D04_der','El palé de Aitana llevará la suya. Habrá que leerla.']
      ]
    },

    R2: { n:2, nombre:'¿Cuántas cajas trae?', puntos:25, quien:'ait', toalla:'Menos mal que Dualito sabía resolverlo.',
      charla: [
        ['ait','AIT_D01','Vale, los números de antes. De cerca ya no asustan tanto.'],
        ['alb','ALB_D02_der','Uno de ellos dice cuántas cajas lleva el palé.'],
        ['ait','AIT_D04','¡Justo lo que necesito saber! ¿Me ayudas a leerlo?']
      ],
      partes: [
        { tipo:'escribir', tab:'La cantidad', q:'¿Cuántas cajas trae este palé?',
          etiqueta:{ cod:'gs1', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          campos:[ { t:'Cajas', n:2, ok:'48' } ], hecho:'48 cajas' },
        { tipo:'decision', tab:'Decidir', q:'El albarán de Aitana dice 2 cajas. ¿Qué hace?',
          etiqueta:{ cod:'gs1', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          ops:['Firma el albarán', 'No firma y avisa a Tano'], ok:1 }
      ],
      pistas: ['Las cajas las cuenta el (37). Lee lo que va justo detrás.', 'Si lo que llega no coincide con el albarán, ¿firmarías?'],
      como: [
        ['Busca el (37)', 'En la línea de números, localiza el (37).'],
        ['Lee lo que sigue', 'Las cifras hasta el siguiente paréntesis son las cajas.'],
        ['Compara', 'Si no coincide con el albarán, no se firma.']
      ],
      solucion: '48 cajas. No se firma.',
      explicacion: 'El (37) dice 48 cajas y el albarán, 2. Si no coincide, no se firma.',
      clave: ['48 cajas, no 2', 'El (37) dice 48. El albarán, 2. No se firma.'],
      despues: [
        ['ait','AIT_D04','Cuarenta y ocho cajas… ¿Dónde pensaban que iba a meterlas? No firmo.'],
        ['alb','ALB_D09_der','Bien dicho. Lo que no cuadra, no se firma.']
      ]
    },

    R3: { n:3, nombre:'La matrícula del palé', puntos:25, quien:'dua', toalla:'Menos mal que Alberto sabía resolverlo.',
      charla: [
        ['dua','dua_09','¡Que no cunda el pánico! Cada palé tiene su propio número.'],
        ['dua','dua_06','Como la matrícula de un coche: no hay dos iguales.'],
        ['dua','dua_01','Se llama SSCC. Va detrás del (00).'],
        ['taf','TAF_D05_der','Mirá, pibe: mi hoja trae la etiqueta de cada entrega. A, B y C.'],
        ['dua','dua_03','Pues a comparar. ¡Ojo, que se parecen mucho!']
      ],
      partes: [
        { tipo:'elegir', q:'¿A qué entrega de la hoja de ruta pertenece este palé?', ok:1,
          etiqueta:{ cod:'gs1', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          ops:[
          { cod:'gs1', cab:['Entrega','A'], tit:'Nº 21', hr:'(00)384123450000000172 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          { cod:'gs1', cab:['Entrega','B'], tit:'Nº 21', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          { cod:'gs1', cab:['Entrega','C'], tit:'Nº 12', hr:'(00)384123450000000363 (02)18412345678902 (37)2 (17)270630 (10)L2706' }
        ]}
      ],
      pistas: ['La matrícula del palé es el número que va detrás del (00).', 'Los dos del 21 solo cambian en las últimas cifras. Míralas una a una.'],
      como: [
        ['Copia el número', 'Apunta en papel las cifras que van detrás del (00) en la etiqueta del palé.'],
        ['Compara', 'Busca en la hoja de ruta el número idéntico, cifra a cifra.'],
        ['Decide', 'La entrega con el mismo número es la dueña del palé.']
      ],
      solucion: 'Entrega B: el palé es de Gala.',
      explicacion: 'Detrás del (00) va la matrícula de cada palé. Solo la de la entrega B es igual, cifra a cifra.',
      clave: ['El dueño del palé', 'Su SSCC coincide con el de la entrega de Gala, en el 21.'],
      despues: []
    },

    R4: { n:4, nombre:'Esta vez, sí', puntos:25, quien:'ait', toalla:'Menos mal que Dualito sabía resolverlo.',
      charla: [
        ['dua','dua_03','¡Bien pensado! La pintura textil también caduca.'],
        ['dua','dua_05','Uy, esta etiqueta lleva dos fechas. ¡Cuidado!'],
        ['ait','AIT_D04','Dos fechas… y solo una es la que me importa. ¿La buscamos?']
      ],
      partes: [
        { tipo:'escribir', tab:'La fecha', q:'¿Cuándo caducan las pinturas?',
          etiqueta:{ cod:'gs1', hr:'(01)18412345678902 (11)261120 (17)270630 (10)L2706' },
          campos:[ { t:'Día', n:2, ok:'30' }, { t:'Mes', n:2, ok:'06' }, { t:'Año', n:2, ok:'27' } ],
          hecho:'30/06/2027' },
        { tipo:'decision', tab:'Decidir', q:'Hoy es 1 de diciembre de 2026. Llegan 2 cajas, como dice el albarán. ¿Qué hace Aitana?',
          etiqueta:{ cod:'gs1', hr:'(01)18412345678902 (11)261120 (17)270630 (10)L2706' },
          ops:['Firma el albarán', 'No firma'], ok:0 }
      ],
      pistas: ['La caducidad es la del (17). La otra fecha es cuándo se fabricó.', 'Se lee en parejas: año, mes y día.'],
      como: [
        ['Busca el (17)', 'Localiza el (17) en la etiqueta de la caja.'],
        ['Parte en tres', 'Las seis cifras son año, mes y día.'],
        ['Compara', 'Si la fecha no ha pasado y la cantidad coincide, se firma.']
      ],
      solucion: '30/06/2027. Se firma.',
      explicacion: 'El (17) es la caducidad: 27 06 30. Está en fecha y llegan las 2 cajas del albarán.',
      clave: ['Pedido correcto', '2 cajas en fecha. Albarán firmado.'],
      despues: []
    }
  }
};
